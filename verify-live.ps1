$ErrorActionPreference = 'Stop'
$url = 'https://greencorridor-ai.netlify.app/'
$local = [IO.File]::ReadAllText((Join-Path $PSScriptRoot 'dist\online\index.html'))
$response = Invoke-WebRequest -Uri $url -UseBasicParsing -Headers @{'Cache-Control'='no-cache'} -MaximumRedirection 0
$live = [Text.Encoding]::UTF8.GetString($response.RawContentStream.ToArray())
Write-Host "Website status $($response.StatusCode)"
if ($response.StatusCode -ne 200 -or $live.Replace("`r`n","`n").Trim() -cne $local.Replace("`r`n","`n").Trim()) {
    Write-Warning 'Page differs from local build. Check the latest production deploy in Netlify.'
    return
}
Write-Host 'Published page matches the local build. Sign in in your browser and confirm your role dashboard loads.'
Start-Process $url
