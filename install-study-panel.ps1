param(
    [string]$HomeDirectory = $env:USERPROFILE
)

$ErrorActionPreference = 'Stop'
$pluginName = 'xueqimo'
$legacyName = 'xueqimo-study-panel'
$packageDirectory = $legacyName
$source = Join-Path $PSScriptRoot 'study-panel'
if (-not (Test-Path -LiteralPath (Join-Path $source 'plugin.json'))) {
    throw "Study panel files not found: $source"
}
if (-not (Get-Command node -ErrorAction SilentlyContinue)) {
    throw 'Install Node.js 22.6 or newer, then reopen PowerShell.'
}

$homePath = [System.IO.Path]::GetFullPath($HomeDirectory)
$pluginRoot = Join-Path $homePath '.codex\plugins'
$target = Join-Path $pluginRoot $packageDirectory
$marketplacePath = Join-Path $homePath '.agents\plugins\marketplace.json'

New-Item -ItemType Directory -Path $pluginRoot -Force | Out-Null
New-Item -ItemType Directory -Path $target -Force | Out-Null
Copy-Item -LiteralPath (Join-Path $source 'plugin.json') -Destination $target -Force
Copy-Item -LiteralPath (Join-Path $source 'mcp.json') -Destination $target -Force
Copy-Item -LiteralPath (Join-Path $source 'server.mjs') -Destination $target -Force
Copy-Item -LiteralPath (Join-Path $source 'README.md') -Destination $target -Force
New-Item -ItemType Directory -Path (Join-Path $target 'assets') -Force | Out-Null
Copy-Item -LiteralPath (Join-Path $source 'assets\icon.svg') -Destination (Join-Path $target 'assets') -Force
New-Item -ItemType Directory -Path (Join-Path $target 'public') -Force | Out-Null
Copy-Item -LiteralPath (Join-Path $source 'public\panel.html') -Destination (Join-Path $target 'public') -Force

$marketplaceDirectory = Split-Path -Parent $marketplacePath
New-Item -ItemType Directory -Path $marketplaceDirectory -Force | Out-Null
if (Test-Path -LiteralPath $marketplacePath) {
    $catalog = Get-Content -LiteralPath $marketplacePath -Raw -Encoding UTF8 | ConvertFrom-Json
    if (-not $catalog.name) { throw "Existing marketplace has no name: $marketplacePath" }
    $entries = @($catalog.plugins | Where-Object { $_.name -ne $pluginName -and $_.name -ne $legacyName })
} else {
    $catalog = [pscustomobject]@{
        name = 'xueqimo-local'
        interface = [pscustomobject]@{ displayName = 'Local plugins' }
        plugins = @()
    }
    $entries = @()
}
$entries += [pscustomobject]@{
    name = $pluginName
    source = [pscustomobject]@{ source = 'local'; path = "./.codex/plugins/$packageDirectory" }
    policy = [pscustomobject]@{ installation = 'AVAILABLE'; authentication = 'ON_INSTALL' }
    category = 'Productivity'
}
$catalog.plugins = $entries
$json = $catalog | ConvertTo-Json -Depth 20
$temporary = "$marketplacePath.tmp"
[System.IO.File]::WriteAllText($temporary, $json + [Environment]::NewLine, [System.Text.UTF8Encoding]::new($false))
Move-Item -LiteralPath $temporary -Destination $marketplacePath -Force

Write-Host "Plugin files: $target"
Write-Host "Marketplace: $marketplacePath"
Write-Host 'Restart ChatGPT Desktop. In Plugins, select the local marketplace and install xueqimo.'
Write-Host 'Sidebar Q&A also requires OPENAI_API_KEY. The outline and concept map do not.'
