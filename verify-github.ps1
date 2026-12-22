$ErrorActionPreference = 'Stop'
$base = 'https://raw.githubusercontent.com/tejasvirathi08-arch/greencorridor-ai/main/'
$client = New-Object System.Net.WebClient
try {
    foreach ($name in 'index.html','map.html','push.js') {
        $local = [IO.File]::ReadAllText((Join-Path $PSScriptRoot "dist/online/$name"))
        $remote = [Text.Encoding]::UTF8.GetString($client.DownloadData($base + $name))
        if ([string]::Equals($local.Replace("`r`n","`n"),$remote.Replace("`r`n","`n"),[StringComparison]::Ordinal)) {
            Write-Host "$name matches GitHub main."
        } else {
            Write-Host "$name differs from GitHub main. Review before deploying."
        }
    }
} catch {
    Write-Warning "Comparison incomplete. $($_.Exception.Message)"
    exit 1
} finally {
    $client.Dispose()
}
