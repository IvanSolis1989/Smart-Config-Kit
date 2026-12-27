#Requires -Version 7.0

$ErrorActionPreference = 'Stop'
$ProgressPreference = 'SilentlyContinue'
$utf8 = [Text.UTF8Encoding]::new($false)
[Console]::InputEncoding = $utf8
[Console]::OutputEncoding = $utf8

try {
    $request = ConvertFrom-Json -InputObject ([Console]::In.ReadToEnd()) -AsHashtable
    $uri = [Uri]$request.url
    if ($uri.Scheme -cne 'https' -or -not $uri.IsDefaultPort -or $uri.UserInfo -or $uri.Query -or $uri.Fragment) {
        throw 'Invalid HTTPS destination'
    }

    if ($uri.Host -ceq 'api.cloudflare.com') {
        $kvPath = '^/client/v4/accounts/[A-Fa-f0-9]{32}/storage/kv/namespaces/[A-Fa-f0-9]{32}/values/'
        $kvKeys = '(?:static%3Afusion%3A(?:contract%3Av1|recovery-contract%3Av1|clashmeta|verified-pair%3Av1)|scki%3Alocal-substore-sync%3Av1)$'
        if ($uri.AbsolutePath -cnotmatch ($kvPath + $kvKeys) -or $request.method -cnotin @('GET', 'PUT') -or
            $request.headers['authorization'] -cnotmatch '^Bearer [A-Za-z0-9._~+/-]+=*$') {
            throw 'Invalid KV request'
        }
    } elseif ($uri.Host -ceq 'gist.githubusercontent.com') {
        if ($request.method -cne 'GET' -or $uri.AbsolutePath -cnotmatch '^/[\w-]+/[A-Fa-f0-9]+/raw(?:/(?:[A-Fa-f0-9]{40}/)?[^/]+)?$' -or
            $request.headers.Contains('authorization')) {
            throw 'Invalid Gist request'
        }
    } else {
        throw 'Invalid HTTPS destination'
    }

    $headers = @{}
    foreach ($name in $request.headers.Keys) {
        if ($name -cnotin @('accept', 'cache-control', 'content-type', 'user-agent', 'authorization')) {
            throw 'Invalid request header'
        }
        $headers[$name] = [string]$request.headers[$name]
    }
    $parameters = @{
        Uri = $uri
        Method = $request.method
        Headers = $headers
        MaximumRedirection = 0
        SkipHttpErrorCheck = $true
        TimeoutSec = 55
    }
    if ($headers.ContainsKey('content-type')) {
        $parameters.ContentType = $headers['content-type']
        $headers.Remove('content-type')
    }
    if ($null -ne $request.body) {
        $parameters.Body = $utf8.GetBytes([string]$request.body)
    }

    $response = Invoke-WebRequest @parameters
    if ($response.StatusCode -ge 300 -and $response.StatusCode -lt 400) {
        throw 'Redirect refused'
    }
    if ($response.RawContentStream.Length -gt 25MB) {
        throw 'Response exceeds size limit'
    }
    $responseHeaders = @{}
    foreach ($name in $response.Headers.Keys) {
        $responseHeaders[$name] = $response.Headers[$name] -join ', '
    }
    $data = @{
        status = [int]$response.StatusCode
        headers = $responseHeaders
        bodyBase64 = [Convert]::ToBase64String($response.RawContentStream.ToArray())
    }
    [Console]::Out.Write((ConvertTo-Json -InputObject $data -Compress -Depth 4))
} catch {
    [Console]::Error.WriteLine('Fusion HTTPS request failed.')
    exit 1
}
