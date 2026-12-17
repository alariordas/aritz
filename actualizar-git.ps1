$ErrorActionPreference = 'Stop'
$repo = $PSScriptRoot
Set-Location -LiteralPath $repo

if (-not (Test-Path -LiteralPath (Join-Path $repo '.git'))) {
    Write-Error "No se encontro un repositorio Git en: $repo"
    exit 1
}

$branch = (git rev-parse --abbrev-ref HEAD).Trim()
if (-not $branch) {
    Write-Error "No se pudo detectar la rama actual."
    exit 1
}

Write-Host "Repositorio: $repo"
Write-Host "Rama actual: $branch"
Write-Host "Obteniendo cambios remotos..."
git fetch --prune origin
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }

Write-Host "Actualizando rama '$branch'..."
git pull --ff-only origin $branch
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }

Write-Host "Estado final:"
git status --short --branch
