<?php
// Yeniköy kayıtları: Google ile giren oyuncunun ilerlemesi burada durur, başka cihazda kaldığı yerden sürer.
// PHP 7.0 ve üstünde çalışır. Ad ve e-posta saklanmaz; dosya adı, Google kullanıcı numarasının geri çevrilemeyen özetidir.
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
header('X-Robots-Tag: noindex');
const GOOGLE_ID = '231519660970-nr4s1si94qt5hjdp4dl0n3rr7d8fqcai.apps.googleusercontent.com';     // Google Cloud'daki OAuth istemci kimliği (gizli değildir); boşken giriş düğmesi görünmez
const CIHAZ_EN = 10;      // bir hesapta aynı anda açık en çok cihaz
const KAYIT_EN = 5000;    // en çok hesap
const BOY_EN = 60000;     // bir kaydın en büyük boyu
function son($a) { echo json_encode($a, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES); exit; }
if ($_SERVER['REQUEST_METHOD'] !== 'POST') son(['var' => 1, 'id' => GOOGLE_ID]);
if (($_SERVER['HTTP_X_ODA'] ?? '') !== '1') { http_response_code(400); son(['hata' => 'istek']); }
$g = json_decode((string)file_get_contents('php://input', false, null, 0, 200000), true);
if (!is_array($g)) { http_response_code(400); son(['hata' => 'istek']); }
if (GOOGLE_ID === '') son(['hata' => 'kapali']);
$kl = dirname(__DIR__) . '/yenikoy-veri';
if (!is_dir($kl) && @mkdir($kl, 0700, true)) @file_put_contents("$kl/.htaccess", "Require all denied\n");
$kl .= '/kayit';
if (!is_dir($kl) && !@mkdir($kl, 0700, true) && !is_dir($kl)) son(['hata' => 'klasor']);

// Google'ın imza sertifikaları; süresi dolana kadar saklanır
function indir($u) {
    $sure = 3600;
    if (function_exists('curl_init')) {
        $c = curl_init($u);
        curl_setopt_array($c, [CURLOPT_RETURNTRANSFER => true, CURLOPT_TIMEOUT => 8, CURLOPT_CONNECTTIMEOUT => 5, CURLOPT_HEADERFUNCTION => function ($c, $s) use (&$sure) { if (preg_match('/^cache-control:.*max-age=(\d+)/i', $s, $m)) $sure = (int)$m[1]; return strlen($s); }]);
        $y = curl_exec($c); $k = curl_getinfo($c, CURLINFO_HTTP_CODE); curl_close($c);
        return $k === 200 ? [$y, $sure] : null;
    }
    $y = @file_get_contents($u, false, stream_context_create(['http' => ['timeout' => 8]]));
    return $y === false ? null : [$y, $sure];
}
function sertifika($kid, $kl) {
    $d = "$kl/google.json"; $o = json_decode((string)@file_get_contents($d), true);
    $taze = is_array($o) && $o['son'] > time();
    if ($taze && isset($o['c'][$kid])) return $o['c'][$kid];
    if ($taze && time() - ($o['al'] ?? 0) < 60) return null; // bilinmeyen anahtarla art arda istek yapılmasın
    $y = indir('https://www.googleapis.com/oauth2/v1/certs'); $c = $y ? json_decode($y[0], true) : null;
    if (!is_array($c)) son(['hata' => 'sertifika']);
    @file_put_contents($d, json_encode(['son' => time() + max(300, min(86400, $y[1])), 'al' => time(), 'c' => $c]), LOCK_EX);
    return $c[$kid] ?? null;
}
function jeton_coz($j, $kl) {
    $p = explode('.', $j); if (count($p) !== 3) return null;
    $b = function ($s) { return (string)base64_decode(strtr($s, '-_', '+/')); };
    $bas = json_decode($b($p[0]), true); $g = json_decode($b($p[1]), true);
    if (!is_array($bas) || !is_array($g) || ($bas['alg'] ?? '') !== 'RS256' || !is_string($bas['kid'] ?? null)) return null;
    if (($g['aud'] ?? '') !== GOOGLE_ID || !in_array($g['iss'] ?? '', ['accounts.google.com', 'https://accounts.google.com'], true) || ($g['exp'] ?? 0) < time() - 60) return null;
    $s = sertifika($bas['kid'], $kl); $k = $s ? openssl_pkey_get_public($s) : false;
    if (!$k || openssl_verify($p[0] . '.' . $p[1], $b($p[2]), $k, OPENSSL_ALGO_SHA256) !== 1) return null;
    return is_string($g['sub'] ?? null) && $g['sub'] !== '' ? $g : null;
}
$is = (string)($g['k'] ?? ''); $ad = '';
if ($is === 'gir') {
    $t = jeton_coz((string)($g['jeton'] ?? ''), $kl);
    if (!$t) son(['hata' => 'jeton']);
    $u = substr(hash('sha256', 'yenikoy:' . $t['sub']), 0, 32);
    $ad = (string)($t['given_name'] ?? $t['name'] ?? '');
} else {
    $u = (string)($g['u'] ?? '');
    if (!in_array($is, ['al', 'yaz', 'cik'], true) || !preg_match('/^[a-f0-9]{32}$/', $u) || !preg_match('/^[a-f0-9]{64}$/', (string)($g['o'] ?? ''))) son(['hata' => 'istek']);
}
$d = "$kl/u-$u.json";
if (!is_file($d)) {
    if ($is !== 'gir') son(['hata' => 'oturum']);
    if (count(glob("$kl/u-*.json") ?: []) >= KAYIT_EN) son(['hata' => 'yogun']);
}
$f = @fopen($d, 'c+');
if (!$f || !flock($f, LOCK_EX)) son(['hata' => 'klasor']);
$k = json_decode((string)stream_get_contents($f), true);
if (!is_array($k)) $k = ['n' => 0, 'r' => '', 'z' => 0, 's' => null, 'c' => []]; // n sürüm, r son yazanın işareti, s kayıt, c cihazlar
$yaz = false; $cev = [];
$kayit = function () use (&$k) { return ['n' => $k['n'], 'r' => $k['r'], 'z' => $k['z'], 's' => $k['s']]; };
if ($is === 'gir') {
    $o = bin2hex(random_bytes(32));
    $k['c'][] = [hash('sha256', $o), time()]; $k['c'] = array_slice($k['c'], -CIHAZ_EN);
    $yaz = true; $cev = ['u' => $u, 'o' => $o, 'ad' => $ad] + $kayit();
} else {
    $h = hash('sha256', $g['o']); $i = -1;
    foreach ($k['c'] as $j => $c) if (hash_equals($c[0], $h)) $i = $j;
    if ($i < 0) { flock($f, LOCK_UN); son(['hata' => 'oturum']); }
    if ($is === 'cik') { array_splice($k['c'], $i, 1); $yaz = true; $cev = ['tamam' => 1]; }
    elseif ($is === 'al') {
        if (time() - $k['c'][$i][1] > 86400) { $c = $k['c'][$i]; $c[1] = time(); array_splice($k['c'], $i, 1); $k['c'][] = $c; $yaz = true; }
        $cev = $kayit();
    } else {
        $s = $g['s'] ?? null; $r = (string)($g['r'] ?? '');
        if (!is_string($s) || strlen($s) > BOY_EN || !is_array(json_decode($s, true)) || !preg_match('/^[a-z0-9]{8,16}$/', $r)) { flock($f, LOCK_UN); son(['hata' => 'kayit']); }
        if (($g['n'] ?? null) !== $k['n']) $cev = ['hata' => 'eski'] + $kayit(); // bu arada başka cihaz yazmış
        else { $k['n']++; $k['r'] = $r; $k['z'] = time(); $k['s'] = $s; $yaz = true; $cev = ['tamam' => 1, 'n' => $k['n'], 'z' => $k['z']]; }
    }
}
if ($yaz) { $ham = json_encode($k, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES); ftruncate($f, 0); rewind($f); fwrite($f, $ham); fflush($f); }
flock($f, LOCK_UN); fclose($f);
son($cev);
