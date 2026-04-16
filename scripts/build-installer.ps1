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
