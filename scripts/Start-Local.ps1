# Orbit Desk — local static preview (loopback only)
param(
  [int]$Port = 8768
)
$ErrorActionPreference = "Stop"
$root = Split-Path -Parent $PSScriptRoot
Set-Location $root
Write-Host "Orbit Desk  http://127.0.0.1:$Port/app/"
Write-Host "Packs: ?pack=studio | ?pack=research | ?pack=astronomy-pose"
python -m http.server $Port --bind 127.0.0.1
