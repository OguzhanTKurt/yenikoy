<?php
// Yeniköy online: oda listesi, bağlantı mesajları ve doğrudan bağlantı kurulamazsa konum aktarımı.
// PHP 7.0 ve üstünde çalışır. Veritabanı kullanmaz; her oda küçük bir dosyadır.
// Hikâyesiz oda boşalınca silinir. Hikâyeli odanın ilerlemesi saklanır, 90 gün girilmezse silinir.
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
header('X-Robots-Tag: noindex');
const ENCOK = 10;       // bir odadaki en çok oyuncu
const SUS = 20;         // bu kadar saniye ses gelmeyen oyuncu düşer
const ODA_EN = 400;     // aynı anda açık en çok oda
const HK_EN = 1000;     // saklanan en çok hikâyeli oda
function son($a) { echo json_encode($a, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES); exit; }
// Hikâye ilerlemesi: q görev, f işaretler, eg yumurtalar, la kuzular, ba yüklenen balyalar, se gezilen yerler.
// Birleştirme hep ileri gider; aynı anda gelen iki bildirim birbirini ezmez.
function hk_temiz($h) {
    $t = ['q' => 0, 'f' => 0, 'eg' => 0, 'la' => [[0, ''], [0, ''], [0, '']], 'ba' => [], 'se' => []];
    if (!is_array($h)) return $t;
    foreach (['q' => 23, 'f' => 16383, 'eg' => 31] as $k => $en) if (isset($h[$k]) && is_int($h[$k])) $t[$k] = max(0, min($en, $h[$k]));
    for ($i = 0; $i < 3; $i++) { $l = $h['la'][$i] ?? null; if (is_array($l) && is_int($l[0] ?? null)) $t['la'][$i] = [max(0, min(2, $l[0])), is_string($l[1] ?? null) && preg_match('/^[a-z0-9]{8}$/', $l[1]) ? $l[1] : '']; }
    foreach (['ba' => 5, 'se' => 199] as $k => $en) if (isset($h[$k]) && is_array($h[$k])) foreach (array_slice($h[$k], 0, 200) as $v) if (is_int($v) && $v >= 0 && $v <= $en && !in_array($v, $t[$k], true)) $t[$k][] = $v;
    sort($t['se']);
    return $t;
}
function hk_bir($a, $b) {
    $r = ['q' => max($a['q'], $b['q']), 'f' => $a['f'] | $b['f'], 'eg' => $a['eg'] | $b['eg'], 'la' => [], 'ba' => $a['ba'], 'se' => array_values(array_unique(array_merge($a['se'], $b['se'])))];
    for ($i = 0; $i < 3; $i++) { $x = $a['la'][$i]; $y = $b['la'][$i]; $r['la'][] = $x[0] !== $y[0] ? ($x[0] > $y[0] ? $x : $y) : ($x[1] === '' || ($y[1] !== '' && strcmp($y[1], $x[1]) < 0) ? $y : $x); }
    if (count($b['ba']) > count($a['ba']) || (count($b['ba']) === count($a['ba']) && strcmp(implode($b['ba']), implode($a['ba'])) < 0)) $r['ba'] = $b['ba'];
    sort($r['se']);
    return $r;
}
if ($_SERVER['REQUEST_METHOD'] !== 'POST') son(['var' => 1, 's' => 1]);
if (($_SERVER['HTTP_X_ODA'] ?? '') !== '1') { http_response_code(400); son(['hata' => 'istek']); }
$g = json_decode((string)file_get_contents('php://input', false, null, 0, 90000), true);
if (!is_array($g)) { http_response_code(400); son(['hata' => 'istek']); }
$kod = (string)($g['o'] ?? '');
if (!preg_match('/^[A-Z0-9]{4,8}$/', $kod)) son(['hata' => 'kod']);
$id = (string)($g['id'] ?? ''); $an = (string)($g['an'] ?? ''); $k = (string)($g['k'] ?? '');
$bak = $k === 'bak'; $ac = $k === 'ac';
if (!$bak && !$ac && (!preg_match('/^[a-z][a-z0-9]{7}$/', $id) || !preg_match('/^[a-z0-9]{16}$/', $an))) son(['hata' => 'kimlik']);

// Sitenin bir üst klasörü dışarıya kapalıdır; yazılamıyorsa geçici klasör
$kl = dirname(__DIR__) . '/yenikoy-veri';
if (!is_dir($kl) && @mkdir($kl, 0700, true)) @file_put_contents("$kl/.htaccess", "Require all denied\n");
if (!is_dir($kl) || !is_writable($kl)) { $kl = sys_get_temp_dir() . '/yenikoy-oda'; if (!is_dir($kl) && !@mkdir($kl, 0700, true) && !is_dir($kl)) son(['hata' => 'klasor']); }
$dosya = "$kl/$kod.json"; $hk = "$kl/h-$kod.json"; // h- ile başlayan: hikâyeli oda
if ($ac) {
    if (is_file($dosya)) son(['hata' => 'var']);
    if (!is_file($hk) && count(glob("$kl/h-*.json") ?: []) >= HK_EN) son(['hata' => 'yogun']);
    $dosya = $hk;
} elseif (is_file($hk)) $dosya = $hk;
elseif (!is_file($dosya)) {
    if ($bak) son(['p' => []]);
    if (count(glob("$kl/*.json") ?: []) >= ODA_EN + HK_EN) son(['hata' => 'yogun']);
}
$tur = $dosya === $hk;
if (random_int(1, 300) === 1) foreach (glob("$kl/*.json") ?: [] as $f) {
    $yas = time() - (int)@filemtime($f); $h = strncmp(basename($f), 'h-', 2) === 0;
    if ($yas > ($h ? 7776000 : 7200) || ($h && $yas > 86400 && @filesize($f) < 200 && strpos((string)@file_get_contents($f), '"n":0,') !== false)) @unlink($f); // n 0: açılmış ama hiç girilmemiş
}

$f = @fopen($dosya, 'c+');
if (!$f || !flock($f, LOCK_EX)) son(['hata' => 'klasor']);
$o = json_decode((string)stream_get_contents($f), true);
$z = microtime(true);
if (!is_array($o)) $o = ['p' => [], 'm' => [], 'n' => 0];
if (!isset($o['h'])) $o['h'] = [$tur ? 9.8 : 10, $z, 0, $z]; // odanın saati: oyun saati, ayarlandığı an, kış mı, sürüm
if ($tur) $o['hk'] = hk_temiz($o['hk'] ?? null);
foreach ($o['p'] as $i => $p) if ($z - $p['z'] > SUS) unset($o['p'][$i]);
if ($bak) { flock($f, LOCK_UN); son(['p' => array_values(array_map(function ($p) { return $p['ad']; }, $o['p']))] + ($tur ? ['tur' => 1, 'hk' => $o['hk']] : [])); }
if ($tur && isset($g['hk'])) $o['hk'] = hk_bir($o['hk'], hk_temiz($g['hk']));
// boş duran hikâyeli odada saat ilerlemez: bırakıldığı saatten sürer
if ($tur && !$o['p'] && $k === 'y') { if (isset($o['zs'])) $o['h'] = [fmod($o['h'][0] + max(0, $o['zs'] - $o['h'][1]) / 50, 24), $z, $o['h'][2], $z]; }
if ($tur && $k === 'y') $o['zs'] = $z;

$kes = function_exists('mb_substr') ? 'mb_substr' : 'substr';
$ad = $kes(trim(preg_replace('/[\p{C}<>&]+/u', '', (string)($g['ad'] ?? '')) ?? ''), 0, 16) ?: 'Misafir';
if ($ac) $cev = ['tamam' => 1];
elseif ($k === 'cik') { if (isset($o['p'][$id]) && hash_equals($o['p'][$id]['an'], $an)) unset($o['p'][$id]); $cev = ['t' => $z]; }
else {
    if (isset($o['p'][$id])) { if (!hash_equals($o['p'][$id]['an'], $an)) { flock($f, LOCK_UN); son(['hata' => 'kimlik']); } }
    else {
        if (count($o['p']) >= ENCOK) { flock($f, LOCK_UN); son(['hata' => 'dolu']); }
        $dolu = array_column($o['p'], 'y'); $y = 0; while (in_array($y, $dolu, true)) $y++;
        $o['p'][$id] = ['an' => $an, 'j' => ++$o['n'], 'y' => $y, 's' => null, 'sz' => 0];
    }
    $p = &$o['p'][$id]; $p['z'] = $z; $p['ad'] = $ad;
    $p['a'] = [max(0, min(20, (int)($g['a'][0] ?? 0))), max(0, min(30, (int)($g['a'][1] ?? 0)))];
    if (isset($g['s']) && is_string($g['s']) && strlen($g['s']) <= 1600) { $p['s'] = $g['s']; $p['sz'] = $z; }
    unset($p);
    $h = $g['h'] ?? null; // en son ayarlanan saat geçerli
    if (is_array($h) && count($h) === 4 && count(array_filter($h, 'is_numeric')) === 4 && $h[0] >= 0 && $h[0] < 24 && abs($h[1] - $z) < 60 && $h[3] > $o['h'][3] && $h[3] < $z + 5) $o['h'] = [(float)$h[0], (float)$h[1], $h[2] ? 1 : 0, (float)$h[3]];
    // mesajlar: alan kişi numarasını onaylayana kadar bekler
    $al = (int)($g['al'] ?? 0);
    $o['m'] = array_values(array_filter($o['m'], function ($m) use ($z, $id, $al, $o) { return $z - $m[4] < 30 && !($m[1] === $id && $m[0] <= $al) && isset($o['p'][$m[1]]); }));
    foreach (array_slice(is_array($g['m'] ?? null) ? $g['m'] : [], 0, 12) as $m) {
        if (!is_array($m) || !is_string($m[0] ?? null) || !is_string($m[1] ?? null) || strlen($m[1]) > 14000 || !isset($o['p'][$m[0]])) continue;
        $o['m'][] = [++$o['n'], $m[0], $id, $m[1], $z];
    }
    if (count($o['m']) > 200) $o['m'] = array_slice($o['m'], -200);
    $pl = [];
    foreach ($o['p'] as $i => $p) if ($i !== $id) $pl[] = [(string)$i, $p['y'], $p['ad'], $p['a'], $p['s'], $p['s'] === null ? 999999 : (int)round(($z - $p['sz']) * 1000), $p['j']];
    $me = [];
    foreach ($o['m'] as $m) if ($m[1] === $id && $m[0] > $al) $me[] = [$m[0], $m[2], $m[3]];
    $cev = ['t' => $z, 'y' => $o['p'][$id]['y'], 'j' => $o['p'][$id]['j'], 'h' => $o['h'], 'p' => $pl, 'm' => $me] + ($tur ? ['hk' => $o['hk']] : []);
}
$ham = json_encode($o, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
ftruncate($f, 0); rewind($f); fwrite($f, $ham); fflush($f); flock($f, LOCK_UN); fclose($f);
if (!$o['p'] && !$tur) @unlink($dosya);
son($cev);
