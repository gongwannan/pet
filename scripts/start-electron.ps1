$ErrorActionPreference = "Stop"

$root = Split-Path -Parent $PSScriptRoot
$bundledNode = Join-Path $env:USERPROFILE ".cache\codex-runtimes\codex-primary-runtime\dependencies\node\bin\node.exe"
$systemNode = (Get-Command node -ErrorAction SilentlyContinue | Select-Object -First 1).Source

if (Test-Path $bundledNode) {
  $node = $bundledNode
} elseif ($systemNode) {
  $node = $systemNode
} else {
  throw "Node.js was not found. Install Node.js, then run npm install."
}

$electronCli = Join-Path $root "node_modules\electron\cli.js"
if (-not (Test-Path $electronCli)) {
  throw "Electron is not installed. Run npm install first."
}

& $node $electronCli $root
