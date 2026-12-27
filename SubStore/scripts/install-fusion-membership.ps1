# Windows deployment for SubStore Fusion Membership Sync v1.0.0.
[CmdletBinding()]
param(
    [Parameter(Mandatory = $true)]
    [string] $ConfigPath,
    [string] $LegacySyncPath,
    [switch] $StageOnly
)

Set-StrictMode -Version Latest
$ErrorActionPreference = 'Stop'
$taskName = 'SubStore Fusion Membership Sync'
$utf8 = New-Object System.Text.UTF8Encoding($false, $true)

function Read-FusionEnvironment {
    param([string] $Path)

    $keys = @(
        'FUSION_LOCAL_URL', 'FUSION_COLLECTION', 'FUSION_ARTIFACT', 'FUSION_GIST_URL',
        'FUSION_KV_BASE', 'FUSION_YAML_MODULE', 'FUSION_WRANGLER_JS', 'FUSION_PWSH'
    )
    try {
        $configText = [IO.File]::ReadAllText((Resolve-Path -LiteralPath $Path).ProviderPath, $utf8)
        if (-not $configText.TrimStart().StartsWith('{')) { throw 'Expected a JSON object.' }
        $config = ConvertFrom-Json -InputObject $configText
    } catch {
        throw 'Unable to read the private environment JSON from -ConfigPath.'
    }

    $properties = @($config.PSObject.Properties)
    if ($properties.Count -ne $keys.Count) {
        throw 'The private JSON must contain exactly the eight supported FUSION_* fields.'
    }

    $environment = [ordered]@{}
    foreach ($property in $properties) {
        if ($property.Name -cnotin $keys) { throw 'The private JSON contains an unsupported field.' }
        if ($property.Value -isnot [string] -or [string]::IsNullOrWhiteSpace($property.Value) -or $property.Value -match '[\x00\r\n]') {
            throw "Invalid value for $($property.Name)."
        }
        $environment[$property.Name] = $property.Value
    }

    foreach ($key in @('FUSION_YAML_MODULE', 'FUSION_WRANGLER_JS', 'FUSION_PWSH')) {
        $modulePath = $environment[$key]
        if ($modulePath -notmatch '^(?:[a-z]:[\\/]|\\\\)' -or -not [IO.File]::Exists($modulePath)) {
            throw "$key must be an absolute path to an existing file."
        }
        $environment[$key] = [IO.Path]::GetFullPath($modulePath)
    }
    return $environment
}

function Get-LegacySyncEdit {
    param([string] $Path)

    $legacyFile = Get-Item -LiteralPath $Path
    if ($legacyFile.PSIsContainer -or $legacyFile.Name -cne 'sync-static-fusion.ps1' -or
        ($legacyFile.Attributes -band [IO.FileAttributes]::ReparsePoint)) {
        throw 'Expected the original sync-static-fusion.ps1 as a regular file.'
    }
    $original = [IO.File]::ReadAllBytes($legacyFile.FullName)
    $source = $utf8.GetString($original)
    $upload = '    Invoke-Wrangler @("kv", "key", "put", "--remote", "--namespace-id", $NamespaceId, $StaticProfileKey, "--path", $profilePath) | Out-Null'
    $log = '    Write-Log "Uploaded $StaticProfileKey."'
    $marker = '    # Disabled by SubStore Fusion Membership Sync: '
    $disabledUpload = $marker + $upload.TrimStart()
    $disabledLog = $marker + $log.TrimStart()

    $anchors = @(
        '$StaticProfileKey = "static:fusion:clashmeta"'
        '$StaticPreviewJsonKey = "static:fusion:clashmeta:json"'
        '$StaticFullKey = "static:fusion:full"'
        '    Invoke-Wrangler @("kv", "key", "put", "--remote", "--namespace-id", $NamespaceId, $StaticPreviewJsonKey, "--path", $JsonPath) | Out-Null'
        '        Invoke-Wrangler @("kv", "key", "put", "--remote", "--namespace-id", $NamespaceId, $StaticFullKey, "--path", $fullConfigPath) | Out-Null'
    )
    foreach ($anchor in $anchors) {
        if ([regex]::Matches($source.TrimStart([char]0xFEFF), ('(?m)^' + [regex]::Escape($anchor) + '\r?$')).Count -ne 1) {
            throw 'Legacy script has unexpected key declarations or upload statements.'
        }
    }
    if ([regex]::Matches($source, '(?i)\$StaticProfileKey\b').Count -ne 3) {
        throw 'Legacy script has unexpected references to its clashmeta key.'
    }

    $activePattern = '(?m)^' + [regex]::Escape($upload) + '\r?\n' + [regex]::Escape($log) + '(?=\r?$)'
    $disabledPattern = '(?m)^' + [regex]::Escape($disabledUpload) + '\r?\n' + [regex]::Escape($disabledLog) + '(?=\r?$)'
    $activeMatch = [regex]::Match($source, $activePattern)
    $disabledMatch = [regex]::Match($source, $disabledPattern)
    if ($activeMatch.Success -eq $disabledMatch.Success) {
        throw 'Legacy script must contain the exact clashmeta upload/log pair or both installer markers.'
    }

    $updated = $source
    if ($activeMatch.Success) {
        $updated = ([regex]::new($activePattern)).Replace($source, {
            param($match)
            $match.Value.Replace($upload, $disabledUpload).Replace($log, $disabledLog)
        }, 1)
    }
    $parseTokens = $null
    $parseErrors = $null
    [System.Management.Automation.Language.Parser]::ParseInput(
        $updated.TrimStart([char]0xFEFF), [ref]$parseTokens, [ref]$parseErrors
    ) | Out-Null
    if ($parseErrors.Count -gt 0) { throw 'Legacy script failed PowerShell syntax validation.' }

    [pscustomobject]@{
        Path        = $legacyFile.FullName
        Original    = $original
        Replacement = $utf8.GetBytes($updated)
        Needed      = $activeMatch.Success
    }
}

function Set-LegacySyncBytes {
    param([string] $Path, [byte[]] $Expected, [byte[]] $Replacement)

    $temporaryPath = Join-Path (Split-Path -Parent $Path) ('.fusion-sync-' + [guid]::NewGuid() + '.tmp')
    try {
        [IO.File]::WriteAllBytes($temporaryPath, $Replacement)
        if ([Convert]::ToBase64String([IO.File]::ReadAllBytes($Path)) -cne [Convert]::ToBase64String($Expected)) {
            throw 'Legacy script changed during installation.'
        }
        [IO.File]::Replace($temporaryPath, $Path, [NullString]::Value)
    } finally {
        if ([IO.File]::Exists($temporaryPath)) { [IO.File]::Delete($temporaryPath) }
    }
}

$environment = Read-FusionEnvironment -Path $ConfigPath
$legacyEdit = $null
if ($LegacySyncPath) {
    $legacyEdit = Get-LegacySyncEdit -Path $LegacySyncPath
}

$runtimeFiles = @(
    'fusion-membership.mjs', 'sync-fusion-membership.mjs', 'fusion-publication-guard.mjs',
    'fusion-windows-transport.mjs', 'fusion-windows-request.ps1',
    'run-fusion-membership.ps1', 'run-fusion-membership-hidden.vbs',
    'local\merge-subscription-userinfo.js'
)
foreach ($file in $runtimeFiles) {
    if (-not [IO.File]::Exists((Join-Path $PSScriptRoot $file))) { throw "Missing runtime file $file." }
}
$nodePath = (Get-Command node.exe -CommandType Application | Select-Object -First 1).Source
$wscriptPath = Join-Path $env:SystemRoot 'System32\wscript.exe'
if (-not [IO.File]::Exists($wscriptPath)) { throw 'The Windows Script Host is required for the hidden task.' }

$root = Join-Path $env:LOCALAPPDATA 'SubStore-Fusion-Sync'
$releases = Join-Path $root 'releases'
$release = [DateTime]::UtcNow.ToString('yyyyMMddTHHmmssfffZ') + '-' + [guid]::NewGuid().ToString('N').Substring(0, 8)
$runtimePath = Join-Path $releases $release
[IO.Directory]::CreateDirectory((Join-Path $runtimePath 'local')) | Out-Null
foreach ($file in $runtimeFiles) {
    [IO.File]::Copy((Join-Path $PSScriptRoot $file), (Join-Path $runtimePath $file))
}
$runtimeConfig = @{ nodePath = $nodePath; environment = $environment } | ConvertTo-Json -Depth 3
[IO.File]::WriteAllText((Join-Path $runtimePath 'environment.json'), $runtimeConfig, $utf8)

$identity = [System.Security.Principal.WindowsIdentity]::GetCurrent()
$userSid = $identity.User.Value
$hiddenRunner = Join-Path $runtimePath 'run-fusion-membership-hidden.vbs'
$actionArguments = '/B /NoLogo "' + $hiddenRunner + '"'
$xmlCommand = [Security.SecurityElement]::Escape($wscriptPath)
$xmlArguments = [Security.SecurityElement]::Escape($actionArguments)
$xmlWorkingDirectory = [Security.SecurityElement]::Escape($runtimePath)
$startBoundary = [DateTime]::UtcNow.AddMinutes(1).ToString("yyyy-MM-dd'T'HH:mm:ss'Z'")
# An omitted repetition Duration makes the five-minute time trigger indefinite.
$taskXml = @"
<Task version="1.2" xmlns="http://schemas.microsoft.com/windows/2004/02/mit/task">
  <RegistrationInfo><Description>Synchronize SubStore fusion membership to Cloudflare.</Description></RegistrationInfo>
  <Triggers>
    <TimeTrigger>
      <Repetition><Interval>PT5M</Interval></Repetition>
      <StartBoundary>$startBoundary</StartBoundary>
    </TimeTrigger>
  </Triggers>
  <Principals>
    <Principal id="CurrentUser">
      <UserId>$userSid</UserId>
      <LogonType>InteractiveToken</LogonType>
      <RunLevel>LeastPrivilege</RunLevel>
    </Principal>
  </Principals>
  <Settings>
    <MultipleInstancesPolicy>IgnoreNew</MultipleInstancesPolicy>
    <DisallowStartIfOnBatteries>false</DisallowStartIfOnBatteries>
    <StopIfGoingOnBatteries>false</StopIfGoingOnBatteries>
    <StartWhenAvailable>true</StartWhenAvailable>
    <Hidden>true</Hidden>
    <ExecutionTimeLimit>PT20M</ExecutionTimeLimit>
  </Settings>
  <Actions Context="CurrentUser">
    <Exec>
      <Command>$xmlCommand</Command>
      <Arguments>$xmlArguments</Arguments>
      <WorkingDirectory>$xmlWorkingDirectory</WorkingDirectory>
    </Exec>
  </Actions>
</Task>
"@
$taskXmlPath = Join-Path $runtimePath 'scheduled-task.xml'
[IO.File]::WriteAllText($taskXmlPath, $taskXml, $utf8)

$legacyStatus = 'not-requested'
$legacyBackup = $null
$taskBackup = $null
if ($legacyEdit) {
    $legacyStatus = if ($legacyEdit.Needed) { 'pending' } else { 'already-disabled' }
}
if (-not $StageOnly) {
    $existing = Get-ScheduledTask -TaskPath '\' | Where-Object TaskName -EQ $taskName
    $backupPath = Join-Path (Join-Path $root 'backups') $release
    if ($existing) {
        # Task Scheduler can report the principal as a short account name.
        $existingUserSid = [string]$existing.Principal.UserId
        if ($existingUserSid -notmatch '^S-\d+-\d+(?:-\d+)+$') {
            try {
                $account = [Security.Principal.NTAccount]::new($existingUserSid)
                $existingUserSid = $account.Translate([Security.Principal.SecurityIdentifier]).Value
            } catch [Security.Principal.IdentityNotMappedException], [ArgumentException] {
                $existingUserSid = $null
            }
        }
        $actions = @($existing.Actions)
        $argumentPattern = '^/B /NoLogo "' + [regex]::Escape($releases) + '\\[^\\"]+\\run-fusion-membership-hidden\.vbs"$'
        if ($existingUserSid -ine $userSid -or $actions.Count -ne 1 -or
            $actions[0].Execute -ine $wscriptPath -or $actions[0].Arguments -notmatch $argumentPattern) {
            throw 'An unrelated scheduled task already uses the requested name.'
        }
        [IO.Directory]::CreateDirectory($backupPath) | Out-Null
        $taskBackup = Join-Path $backupPath 'scheduled-task.xml'
        $oldXml = Export-ScheduledTask -TaskPath '\' -TaskName $taskName
        # The export declares UTF-16, so save it with the matching BOM and encoding.
        [IO.File]::WriteAllText($taskBackup, $oldXml, [Text.Encoding]::Unicode)
    }
    if ($legacyStatus -eq 'pending') {
        [IO.Directory]::CreateDirectory($backupPath) | Out-Null
        $legacyBackup = Join-Path $backupPath 'sync-static-fusion.ps1'
        [IO.File]::WriteAllBytes($legacyBackup, $legacyEdit.Original)
        Set-LegacySyncBytes -Path $legacyEdit.Path -Expected $legacyEdit.Original -Replacement $legacyEdit.Replacement
        $legacyStatus = 'disabled'
    }

    try {
        Register-ScheduledTask -TaskPath '\' -TaskName $taskName -Xml $taskXml -Force | Out-Null
    } catch {
        if ($legacyStatus -eq 'disabled') {
            try {
                Set-LegacySyncBytes -Path $legacyEdit.Path -Expected $legacyEdit.Replacement -Replacement $legacyEdit.Original
            } catch {
                throw "Task registration and legacy restoration failed. The original script is backed up at $legacyBackup."
            }
        }
        throw
    }
}

[pscustomobject]@{
    TaskName         = $taskName
    StageOnly        = $StageOnly.IsPresent
    RuntimePath      = $runtimePath
    RunnerPath       = Join-Path $runtimePath 'run-fusion-membership.ps1'
    LogPath          = Join-Path $root 'sync.log'
    TaskXmlPath      = $taskXmlPath
    PreviousTaskXml  = $taskBackup
    LegacyStatus     = $legacyStatus
    LegacyBackupPath = $legacyBackup
}
