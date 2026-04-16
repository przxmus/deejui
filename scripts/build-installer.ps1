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
Write-Host "Installer was built by Tauri."
Write-Host "Find it in: src-tauri/target/release/bundle/"
Write-Host "On Windows, the msi or nsis folder is usually the relevant output."
