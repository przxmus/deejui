Param(
  [switch]$SkipFrontendBuild
)

$ErrorActionPreference = "Stop"

$root = Split-Path -Parent $PSScriptRoot
Set-Location $root

if (-not $SkipFrontendBuild) {
  npm run build
}

npm run tauri build

Write-Host ""
Write-Host "Installer został zbudowany przez Tauri."
Write-Host "Szukaj go w: src-tauri/target/release/bundle/"
Write-Host "Na Windows zwykle interesuje Cię folder msi lub nsis."
