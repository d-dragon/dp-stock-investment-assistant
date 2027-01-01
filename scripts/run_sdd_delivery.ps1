#!/usr/bin/env pwsh
<#
.SYNOPSIS
Launches or resumes the upgraded project-owned `sdd-feature-delivery` v2.0.0 workflow
for delivering a Pitch + Slice(s) end-to-end via Spec Kit's native workflow engine.

.EXAMPLE
.\scripts\run_sdd_delivery.ps1 -Pitch M-002-A -Slices A1,A2 -Mode checkpoint -Writer claude -Reviewer grok -DryRun

.EXAMPLE
.\scripts\run_sdd_delivery.ps1 -Resume <run_id> -Verdict "gate_spec_plan=approve"
#>

[CmdletBinding(DefaultParameterSetName = 'Run')]
param(
    [Parameter(Mandatory = $true, ParameterSetName = 'Run')]
    [ValidateNotNullOrEmpty()]
    [string]$Pitch,

    [Parameter(ParameterSetName = 'Run')]
    [string[]]$Slices = @(),

    [Parameter(ParameterSetName = 'Run')]
    [string]$SpecLabel = '',

    [Parameter(ParameterSetName = 'Run')]
    [ValidateSet('checkpoint', 'gated', 'unattended')]
    [string]$Mode = 'checkpoint',

    [Parameter(ParameterSetName = 'Run')]
    [ValidateSet('agy', 'claude', 'grok', 'codex', 'copilot', 'muse')]
    [string]$Writer = 'agy',

    [Parameter(ParameterSetName = 'Run')]
    [ValidateSet('agy', 'claude', 'grok', 'codex', 'copilot', 'muse')]
    [string]$Reviewer = 'claude',

    [Parameter(ParameterSetName = 'Run')]
    [ValidateSet('auto', 'agent-tool', 'backend-api', 'frontend', 'full')]
    [string]$Scope = 'auto',

    [Parameter(Mandatory = $true, ParameterSetName = 'Resume')]
    [string]$Resume,

    [Parameter(ParameterSetName = 'Resume')]
    [string]$Verdict = '',

    [switch]$Json,
    [switch]$DryRun
)

Set-StrictMode -Version Latest
$ErrorActionPreference = 'Stop'

$repoRoot = (Resolve-Path (Join-Path $PSScriptRoot '..')).Path
Set-Location $repoRoot

$specifyCmd = Get-Command specify -ErrorAction SilentlyContinue
if (-not $specifyCmd) {
    throw "Spec Kit CLI ('specify') not found on PATH."
}

if ($PSCmdlet.ParameterSetName -eq 'Resume') {
    $argsList = @('workflow', 'resume', $Resume)
    if (-not [string]::IsNullOrWhiteSpace($Verdict)) {
        $argsList += @('-i', $Verdict)
    }
    if ($Json) { $argsList += '--json' }
    if ($DryRun) {
        [pscustomobject]@{
            Action  = 'resume'
            RunId   = $Resume
            Command = 'specify ' + ($argsList -join ' ')
        }
        return
    }
    & specify @argsList
    exit $LASTEXITCODE
}

if ($Writer -eq $Reviewer) {
    Write-Warning "Writer ('$Writer') and Reviewer ('$Reviewer') are the same vendor. Cross-vendor verification policy recommends distinct vendors (e.g. claude + grok or agy + claude)."
}

$slicesJoined = (($Slices | Where-Object { -not [string]::IsNullOrWhiteSpace($_) }) -join ',')

# Run deterministic intake pre-check before launching workflow
$pythonExe = if (Test-Path -LiteralPath '.\.venv\Scripts\python.exe') { '.\.venv\Scripts\python.exe' } else { 'python' }
$intakeArgs = @(
    'scripts/sdd_pitch_intake.py',
    '--pitch', $Pitch,
    '--mode', $Mode,
    '--scope', $Scope,
    '--dry-run',
    '--fail-on-blockers'
)
if (-not [string]::IsNullOrWhiteSpace($slicesJoined)) {
    $intakeArgs += @('--slices', $slicesJoined)
}
if (-not [string]::IsNullOrWhiteSpace($SpecLabel)) {
    $intakeArgs += @('--spec-label', $SpecLabel)
}

& $pythonExe @intakeArgs
if ($LASTEXITCODE -ne 0) {
    Write-Error "Pitch intake blocked or failed (exit $LASTEXITCODE). Resolve blockers before launching workflow."
    exit $LASTEXITCODE
}

$workflowArgs = @(
    'workflow', 'run', 'sdd-feature-delivery',
    '-i', "pitch=$Pitch",
    '-i', "slices=$slicesJoined",
    '-i', "spec_label=$SpecLabel",
    '-i', "mode=$Mode",
    '-i', "writer_integration=$Writer",
    '-i', "reviewer_integration=$Reviewer",
    '-i', "scope=$Scope"
)
if ($Json) { $workflowArgs += '--json' }

if ($DryRun) {
    [pscustomobject]@{
        Workflow    = 'sdd-feature-delivery'
        Pitch       = $Pitch
        Slices      = $slicesJoined
        Mode        = $Mode
        Writer      = $Writer
        Reviewer    = $Reviewer
        Scope       = $Scope
        Command     = 'specify ' + ($workflowArgs -join ' ')
    }
    return
}

& specify @workflowArgs
exit $LASTEXITCODE
