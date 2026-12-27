# Windows runner for SubStore Fusion Membership Sync v1.0.0.
[CmdletBinding()]
param([switch] $Check)

Set-StrictMode -Version Latest
$ErrorActionPreference = 'Stop'
$mode = if ($Check) { 'check' } else { 'apply' }
$logPath = Join-Path (Split-Path -Parent (Split-Path -Parent $PSScriptRoot)) 'sync.log'
$status = 'runner_error'
$exitCode = 1
$errorCode = $null

try {
    $runtimeConfig = Get-Content -Raw -Encoding UTF8 -LiteralPath (Join-Path $PSScriptRoot 'environment.json') | ConvertFrom-Json
    $entry = Join-Path $PSScriptRoot 'sync-fusion-membership.mjs'
    $startInfo = New-Object System.Diagnostics.ProcessStartInfo
    $startInfo.FileName = $runtimeConfig.nodePath
    $startInfo.WorkingDirectory = $PSScriptRoot
    $startInfo.Arguments = '"{0}" --{1}' -f $entry, $mode
    $startInfo.UseShellExecute = $false
    $startInfo.CreateNoWindow = $true
    $startInfo.RedirectStandardOutput = $true
    $startInfo.RedirectStandardError = $true
    $startInfo.StandardOutputEncoding = [Text.Encoding]::UTF8
    $startInfo.StandardErrorEncoding = [Text.Encoding]::UTF8

    foreach ($key in @($startInfo.EnvironmentVariables.Keys)) {
        if ($key -like 'FUSION_*') { $startInfo.EnvironmentVariables.Remove($key) }
    }
    foreach ($property in $runtimeConfig.environment.PSObject.Properties) {
        $startInfo.EnvironmentVariables[$property.Name] = $property.Value
    }
    $startInfo.EnvironmentVariables['FUSION_TRANSPORT_MODULE'] = Join-Path $PSScriptRoot 'fusion-windows-transport.mjs'

    $status = 'start_error'
    $process = [System.Diagnostics.Process]::Start($startInfo)
    try {
        $status = 'process_error'
        $stdout = $process.StandardOutput.ReadToEndAsync()
        $stderr = $process.StandardError.ReadToEndAsync()
        $process.WaitForExit()
        $exitCode = $process.ExitCode
        $stdoutText = $stdout.GetAwaiter().GetResult()
        $stderrText = $stderr.GetAwaiter().GetResult()
    } finally {
        $process.Dispose()
    }

    # Only fixed status/error codes may leave the child process's output.
    $status = 'unexpected_result'
    if ($exitCode -eq 0) {
        $exitCode = 1
        $result = ConvertFrom-Json -InputObject $stdoutText
        $successfulStatus = if ($Check) { @('unchanged', 'changes_required') } else { @('unchanged', 'updated') }
        if ($result.status -cin $successfulStatus) {
            $status = $result.status
            $exitCode = 0
        }
    } elseif ($exitCode -eq 2) {
        $result = ConvertFrom-Json -InputObject $stdoutText
        if ($result.status -cin @('pending_candidate', 'pending_gist')) { $status = $result.status }
    } else {
        $status = 'error'
        $result = ConvertFrom-Json -InputObject $stderrText
        $safeCodes = @(
            'invalid_arguments', 'invalid_configuration', 'local_unavailable', 'local_invalid',
            'invalid_local_policy', 'kv_unavailable', 'invalid_cloud_state', 'concurrent_change',
            'local_patch_unverified', 'gist_unavailable', 'artifact_mismatch', 'publication_unverified',
            'kv_write_unverified', 'unexpected_failure'
        )
        if ($result.status -ceq 'error' -and $result.code -cin $safeCodes) { $errorCode = $result.code }
    }
} catch {
    # Input paths, network responses and child diagnostics can contain private data.
    if ($exitCode -eq 0) { $exitCode = 1 }
}

$entryText = '{0} mode={1} status={2} exit={3}' -f [DateTime]::UtcNow.ToString('o'), $mode, $status, $exitCode
if ($errorCode) { $entryText += " code=$errorCode" }
try {
    [IO.File]::AppendAllText($logPath, $entryText + [Environment]::NewLine)
} catch {
    Write-Error 'Unable to append the Fusion Membership Sync log.' -ErrorAction Continue
    if ($exitCode -eq 0) { $exitCode = 1 }
}
Write-Output $entryText
exit $exitCode
