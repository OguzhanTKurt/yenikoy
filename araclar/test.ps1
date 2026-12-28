# Yerel sunucu: oyunu tarayicida acar. Kurulum istemez; PHP varsa online oyun da calisir.
param([switch]$Oyna, [int]$Kapi = 8000, [switch]$Sessiz)
$ErrorActionPreference = 'Stop'
$kok = Split-Path -Parent $PSScriptRoot
$dinle = $null
foreach ($k in $Kapi..($Kapi + 20)) {
  try {
    $dinle = New-Object System.Net.HttpListener
    $dinle.Prefixes.Add("http://localhost:$k/")
    $dinle.Start(); $Kapi = $k; break
  } catch { $dinle = $null }
}
if (-not $dinle) { Write-Host 'Boş bağlantı noktası bulunamadı.'; exit 1 }
$adres = "http://localhost:$Kapi/" + $(if ($Oyna) { '' } else { '?test' })
$php = Get-Command php -ErrorAction SilentlyContinue
Write-Host ''
Write-Host "  Yeniköy açılıyor: $adres"
Write-Host '  Sonuçlar tarayıcıda görünür. Kapatmak için bu pencereyi kapat.'
Write-Host ''
if ($php) {
  $dinle.Stop(); $dinle.Close()
  $env:PHP_CLI_SERVER_WORKERS = 4
  if (-not $Sessiz) { Start-Process $adres }
  & $php.Source -S "localhost:$Kapi" -t $kok
  exit $LASTEXITCODE
}
if (-not $Sessiz) { Start-Process $adres }
$tur = @{ '.html' = 'text/html; charset=utf-8'; '.js' = 'text/javascript; charset=utf-8'; '.json' = 'application/json; charset=utf-8'; '.css' = 'text/css'; '.png' = 'image/png'; '.jpg' = 'image/jpeg'; '.webp' = 'image/webp'; '.webmanifest' = 'application/manifest+json'; '.glb' = 'model/gltf-binary'; '.mp3' = 'audio/mpeg'; '.ogg' = 'audio/ogg' }
$kokYol = [IO.Path]::GetFullPath($kok).TrimEnd('\', '/') + [IO.Path]::DirectorySeparatorChar
while ($dinle.IsListening) {
  $c = $dinle.GetContext(); $y = $c.Response
  try {
    $ad = [Uri]::UnescapeDataString($c.Request.Url.AbsolutePath).TrimStart('/')
    if ($ad -eq '') { $ad = 'index.html' }
    $dosya = [IO.Path]::GetFullPath((Join-Path $kok $ad))
    $y.Headers.Add('Cache-Control', 'no-store')
    if ($dosya.StartsWith($kokYol) -and [IO.File]::Exists($dosya) -and -not $dosya.EndsWith('.php')) {
      $veri = [IO.File]::ReadAllBytes($dosya)
      $t = $tur[[IO.Path]::GetExtension($dosya).ToLower()]
      $y.ContentType = $(if ($t) { $t } else { 'application/octet-stream' })
      $y.ContentLength64 = $veri.Length
      if ($c.Request.HttpMethod -ne 'HEAD') { $y.OutputStream.Write($veri, 0, $veri.Length) }
    } else {
      $y.StatusCode = 404
      if (-not $ad.EndsWith('.php')) { Write-Host "  Bulunamadı: $ad" -ForegroundColor Red }
    }
  } catch { } finally { try { $y.Close() } catch { } }
}
