<#
.SYNOPSIS
  Copy the integration to Home Assistant over the Samba share add-on.

.EXAMPLE
  .\scripts\deploy.ps1
  .\scripts\deploy.ps1 -ConfigShare \\192.168.1.50\config
#>
param(
    [string]$ConfigShare = "\\homeassistant.local\config"
)

$ErrorActionPreference = "Stop"
$source = Join-Path $PSScriptRoot "..\custom_components\zha_viewer"
$target = Join-Path $ConfigShare "custom_components\zha_viewer"

if (-not (Test-Path $ConfigShare)) {
    throw "Cannot reach $ConfigShare. Is the Samba share add-on running, and are you signed in to the share?"
}

New-Item -ItemType Directory -Force $target | Out-Null
# /MIR keeps the target identical to the source; __pycache__ is skipped.
robocopy $source $target /MIR /XD __pycache__ /NFL /NDL /NJH /NJS /NP | Out-Null
if ($LASTEXITCODE -ge 8) { throw "robocopy failed with code $LASTEXITCODE" }

Write-Host "Copied to $target"
Write-Host "Restart Home Assistant for Python changes (Settings > System > Restart)."
