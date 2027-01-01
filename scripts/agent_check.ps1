<#
.SYNOPSIS
  Windows PowerShell wrapper for scripts/agent_check.py (unified agent done-command).
.EXAMPLE
  .\scripts\agent_check.ps1 -Scope spec
  .\scripts\agent_check.ps1 -Scope all -SkipTests
#>
[CmdletBinding()]
param(
    [ValidateSet('backend', 'frontend', 'docs', 'spec', 'all')]
    [string]$Scope = 'all',

    [switch]$WriteBaseline,
    [switch]$Strict,
    [switch]$SkipTests,
    [switch]$NoStateRefresh
)

$ErrorActionPreference = 'Stop'
$repoRoot = Split-Path -Parent $PSScriptRoot
$scriptPath = Join-Path $PSScriptRoot 'agent_check.py'

$venvPython = Join-Path $repoRoot '.venv\Scripts\python.exe'
$pythonExe = if (Test-Path $venvPython) { $venvPython } else { 'python' }

$cliArgs = @($scriptPath, '--scope', $Scope)
if ($WriteBaseline)  { $cliArgs += '--write-baseline' }
if ($Strict)         { $cliArgs += '--strict' }
if ($SkipTests)      { $cliArgs += '--skip-tests' }
if ($NoStateRefresh) { $cliArgs += '--no-state-refresh' }

& $pythonExe @cliArgs
exit $LASTEXITCODE
