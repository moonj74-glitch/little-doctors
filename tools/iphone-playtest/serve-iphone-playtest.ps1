# Little Doctors v18 cartoon hospital: iPhone playtest server for Windows (Windows PowerShell 5.1, built into Windows 10/11).
# Serves this folder's cartoon-demo.html (unchanged) to phones on the same Wi-Fi, with the same security headers as the
# site (_headers). Nothing is installed or changed on the computer. Stop it by closing this window (or Ctrl+C).
# Start it with Start-iPhone-Playtest.cmd (double-click).
param([int]$Port = 8765)
$ErrorActionPreference = 'Stop'

# The v18 build this playtest is for: cartoon-demo.html on branch claude/cartoon-kid-phone-v18 (fingerprint below)
$ExpectedSha256 = '39836dce2b67659bd51260ce55689e6d7826acd19252fcbf5d9d147725e6cf04'

$root = Split-Path -Parent (Split-Path -Parent $PSScriptRoot)          # tools\iphone-playtest -> the project folder
$page = Join-Path $root 'cartoon-demo.html'
$headersFile = Join-Path $root '_headers'
if (-not (Test-Path -LiteralPath $page) -or -not (Test-Path -LiteralPath $headersFile)) {
  Write-Host "Can't find cartoon-demo.html and _headers in $root" -ForegroundColor Red
  Write-Host 'Keep this tools folder inside the downloaded project folder and try again.'
  exit 1
}

# 1. The exact build: check the file's fingerprint before serving it
$body = [System.IO.File]::ReadAllBytes($page)
$sha = [System.Security.Cryptography.SHA256]::Create()
$hash = -join ($sha.ComputeHash($body) | ForEach-Object { $_.ToString('x2') })
if ($hash -ne $ExpectedSha256) {
  Write-Host 'This cartoon-demo.html is NOT the v18 build the playtest is for.' -ForegroundColor Red
  Write-Host "  expected $ExpectedSha256"
  Write-Host "  found    $hash"
  exit 1
}

# 2. The site's own security headers (Content-Security-Policy etc.), read from _headers
$extra = New-Object System.Collections.Generic.List[string]
foreach ($line in [System.IO.File]::ReadAllLines($headersFile)) {
  if ($line -match '^\s+([A-Za-z-]+):\s*(.+)$') { $extra.Add($Matches[1] + ': ' + $Matches[2].Trim()) }
}

# 3. This computer's address on the home network (the network card that has a router)
$addresses = New-Object System.Collections.Generic.List[string]
foreach ($nic in [System.Net.NetworkInformation.NetworkInterface]::GetAllNetworkInterfaces()) {
  if ($nic.OperationalStatus -ne 'Up') { continue }
  $props = $nic.GetIPProperties()
  if ($props.GatewayAddresses.Count -eq 0) { continue }
  foreach ($u in $props.UnicastAddresses) {
    $a = $u.Address
    if ($a.AddressFamily -eq [System.Net.Sockets.AddressFamily]::InterNetwork -and -not $a.ToString().StartsWith('169.254.')) { $addresses.Add($a.ToString()) }
  }
}

$listener = New-Object System.Net.Sockets.TcpListener([System.Net.IPAddress]::Any, $Port)
try { $listener.Start() } catch {
  Write-Host "Port $Port is busy (is the playtest server already open in another window?)." -ForegroundColor Red
  exit 1
}

Write-Host ''
Write-Host '  Little Doctors v18 - iPhone playtest' -ForegroundColor Cyan
Write-Host ('  Build check: OK (v18, fingerprint ' + $hash.Substring(0, 8) + ')') -ForegroundColor Green
Write-Host ''
if ($addresses.Count -gt 0) {
  Write-Host '  On the iPhone (same Wi-Fi), open Safari and type:' -ForegroundColor Yellow
  foreach ($ip in $addresses) { Write-Host ("      http://{0}:{1}/" -f $ip, $Port) -ForegroundColor Yellow }
} else {
  Write-Host '  No Wi-Fi/network address found. Connect this computer to your home Wi-Fi and start again.' -ForegroundColor Red
}
Write-Host ''
Write-Host '  Keep this window open while you play. Close it to stop.'
Write-Host ''

$crlf = "`r`n"
try {
  while ($true) {
    $client = $listener.AcceptTcpClient()
    try {
      $client.ReceiveTimeout = 2000; $client.SendTimeout = 10000
      $stream = $client.GetStream()
      $reader = New-Object System.IO.StreamReader($stream, [System.Text.Encoding]::ASCII, $false, 4096, $true)
      $requestLine = $reader.ReadLine()
      while ($true) { $h = $reader.ReadLine(); if ($null -eq $h -or $h -eq '') { break } }
      $method = ''; $path = ''
      if ($requestLine -match '^(GET|HEAD) (\S+) HTTP/1\.[01]$') { $method = $Matches[1]; $path = $Matches[2] }
      $clean = $path.Split('?')[0]
      if ($method -ne '' -and ($clean -eq '/' -or $clean -eq '/cartoon-demo.html')) {
        $status = '200 OK'; $out = $body; $type = 'text/html; charset=utf-8'
        Write-Host ("  {0}  {1} {2}" -f (Get-Date -Format 'HH:mm:ss'), $client.Client.RemoteEndPoint.Address, $path)
      } else {
        $status = '404 Not Found'; $out = [System.Text.Encoding]::UTF8.GetBytes('Not found'); $type = 'text/plain; charset=utf-8'
      }
      $head = 'HTTP/1.1 ' + $status + $crlf + 'Content-Type: ' + $type + $crlf + 'Content-Length: ' + $out.Length + $crlf +
              'Cache-Control: no-store' + $crlf + 'Connection: close' + $crlf
      foreach ($x in $extra) { $head += $x + $crlf }
      $head += $crlf
      $hb = [System.Text.Encoding]::ASCII.GetBytes($head)
      $stream.Write($hb, 0, $hb.Length)
      if ($method -ne 'HEAD') { $stream.Write($out, 0, $out.Length) }
      $stream.Flush()
    } catch {
      # a phone that opened a connection and sent nothing, or left early: ignore it and carry on
    } finally {
      $client.Close()
    }
  }
} finally {
  $listener.Stop()
}
