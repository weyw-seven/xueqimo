param(
    [string]$HomeDirectory = $env:USERPROFILE
)

$ErrorActionPreference = 'Stop'
$pluginName = 'xueqimo-study-panel'
$source = Join-Path $PSScriptRoot 'study-panel'
if (-not (Test-Path -LiteralPath (Join-Path $source 'plugin.json'))) {
    throw "找不到学习面板插件：$source"
}
if (-not (Get-Command node -ErrorAction SilentlyContinue)) {
    throw '请先安装 Node.js 22.6 或更高版本，并重新打开终端。'
}

$homePath = [System.IO.Path]::GetFullPath($HomeDirectory)
$pluginRoot = Join-Path $homePath '.codex\plugins'
$target = Join-Path $pluginRoot $pluginName
$marketplacePath = Join-Path $homePath '.agents\plugins\marketplace.json'

New-Item -ItemType Directory -Path $pluginRoot -Force | Out-Null
New-Item -ItemType Directory -Path $target -Force | Out-Null
Copy-Item -LiteralPath (Join-Path $source 'plugin.json') -Destination $target -Force
Copy-Item -LiteralPath (Join-Path $source 'mcp.json') -Destination $target -Force
Copy-Item -LiteralPath (Join-Path $source 'server.mjs') -Destination $target -Force
Copy-Item -LiteralPath (Join-Path $source 'README.md') -Destination $target -Force
New-Item -ItemType Directory -Path (Join-Path $target 'public') -Force | Out-Null
Copy-Item -LiteralPath (Join-Path $source 'public\panel.html') -Destination (Join-Path $target 'public') -Force

$marketplaceDirectory = Split-Path -Parent $marketplacePath
New-Item -ItemType Directory -Path $marketplaceDirectory -Force | Out-Null
if (Test-Path -LiteralPath $marketplacePath) {
    $catalog = Get-Content -LiteralPath $marketplacePath -Raw -Encoding UTF8 | ConvertFrom-Json
    if (-not $catalog.name) { throw "现有插件市场缺少名称：$marketplacePath" }
    $entries = @($catalog.plugins | Where-Object { $_.name -ne $pluginName })
} else {
    $catalog = [pscustomobject]@{
        name = 'xueqimo-local'
        interface = [pscustomobject]@{ displayName = '本地插件' }
        plugins = @()
    }
    $entries = @()
}
$entries += [pscustomobject]@{
    name = $pluginName
    source = [pscustomobject]@{ source = 'local'; path = "./.codex/plugins/$pluginName" }
    policy = [pscustomobject]@{ installation = 'AVAILABLE'; authentication = 'ON_INSTALL' }
    category = 'Productivity'
}
$catalog.plugins = $entries
$json = $catalog | ConvertTo-Json -Depth 20
$temporary = "$marketplacePath.tmp"
[System.IO.File]::WriteAllText($temporary, $json + [Environment]::NewLine, [System.Text.UTF8Encoding]::new($false))
Move-Item -LiteralPath $temporary -Destination $marketplacePath -Force

Write-Host "插件文件：$target"
Write-Host "插件市场：$marketplacePath"
Write-Host '请重启 ChatGPT 桌面端，在插件目录中选择该本地市场并安装“学七馍学习面板”。'
Write-Host '侧栏问答还需要本机 OPENAI_API_KEY；目录和概念图无需密钥。'
