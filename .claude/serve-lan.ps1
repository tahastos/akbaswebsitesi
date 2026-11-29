# Ev ağı sunucusu: siteyi aynı modeme bağlı telefondan denemek için (Node/Python ve yönetici izni gerekmez).
# Adres: http://<bilgisayarın ağ adresi>:5501  (ör. http://192.168.1.101:5501). Yalnızca ev ağından erişilir, internete açılmaz.
# Güvenlik: yalnızca sitenin kendi dosyaları verilir (index.html, css/, js/, img/). projeler/ (orijinal fotoğraflar,
# müşteri adları), .git, .claude ve diğer her şey 404 döner.
param([int]$Port = 5501)
$root = [IO.Path]::GetFullPath((Split-Path -Parent $PSScriptRoot))
$types = @{ '.html'='text/html; charset=utf-8'; '.css'='text/css; charset=utf-8'; '.js'='text/javascript; charset=utf-8'; '.png'='image/png'; '.jpg'='image/jpeg'; '.svg'='image/svg+xml'; '.webp'='image/webp'; '.json'='application/json' }
$allowed = '^(index\.html|(css|js|img)/[A-Za-z0-9_./-]+)$'
$l = [System.Net.Sockets.TcpListener]::new([System.Net.IPAddress]::Any, $Port)
$l.Start()
Write-Host "Ev agi sunucusu: port $Port"
while ($true) {
  $c = $l.AcceptTcpClient()
  try {
    $c.ReceiveTimeout = 5000
    $s = $c.GetStream(); $r = New-Object IO.StreamReader($s)
    $line = $r.ReadLine(); while (($h = $r.ReadLine()) -ne $null -and $h -ne '') { }
    $path = ''
    if ($line -match '^GET (\S+) HTTP') { $path = [Uri]::UnescapeDataString(($Matches[1] -split '\?')[0].TrimStart('/')) }
    if ($path -eq '') { $path = 'index.html' }
    $file = [IO.Path]::GetFullPath((Join-Path $root $path))
    if ($path -notmatch '\.\.' -and $path -match $allowed -and $file.StartsWith($root) -and (Test-Path $file -PathType Leaf)) {
      $body = [IO.File]::ReadAllBytes($file); $ext = [IO.Path]::GetExtension($file).ToLower()
      $ct = if ($types[$ext]) { $types[$ext] } else { 'application/octet-stream' }
      $head = "HTTP/1.1 200 OK`r`nContent-Type: $ct`r`nContent-Length: $($body.Length)`r`nCache-Control: no-cache`r`nConnection: close`r`n`r`n"
    } else {
      $body = [Text.Encoding]::UTF8.GetBytes('Bulunamadi'); $head = "HTTP/1.1 404 Not Found`r`nContent-Type: text/plain`r`nContent-Length: $($body.Length)`r`nConnection: close`r`n`r`n"
    }
    $hb = [Text.Encoding]::ASCII.GetBytes($head); $s.Write($hb, 0, $hb.Length); $s.Write($body, 0, $body.Length); $s.Flush()
  } catch { } finally { $c.Close() }
}
