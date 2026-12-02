$ErrorActionPreference = 'Stop'

$sqlFile = Join-Path $PSScriptRoot 'purchase_preconditions.sql'
if (-not (Test-Path $sqlFile)) {
  throw "Khong tim thay file SQL: $sqlFile"
}

$envFile = Join-Path $PSScriptRoot '..\..\backend\.env'
$dbName = 'torano_shop'
$dbUser = 'torano_user'
$dbPass = 'torano_pass'

if (Test-Path $envFile) {
  foreach ($line in Get-Content $envFile) {
    if ($line -match '^MYSQL_DATABASE=(.+)$') { $dbName = $Matches[1].Trim() }
    if ($line -match '^MYSQL_USER=(.+)$') { $dbUser = $Matches[1].Trim() }
    if ($line -match '^MYSQL_PASSWORD=(.+)$') { $dbPass = $Matches[1].Trim() }
  }
}

$containerStatus = docker inspect -f '{{.State.Running}}' torano-mysql 2>$null
if ($containerStatus -ne 'true') {
  Push-Location (Join-Path $PSScriptRoot '..\..\backend')
  try {
    docker compose up -d mysql | Out-Null
  } finally {
    Pop-Location
  }

  $deadline = (Get-Date).AddSeconds(60)
  while ((Get-Date) -lt $deadline) {
    $health = docker inspect -f '{{.State.Health.Status}}' torano-mysql 2>$null
    if ($health -eq 'healthy') { break }
    Start-Sleep -Seconds 2
  }
}

Get-Content -Raw -Encoding UTF8 $sqlFile |
  docker exec -i torano-mysql mysql --default-character-set=utf8mb4 "-u$dbUser" "-p$dbPass" "$dbName"

if ($LASTEXITCODE -ne 0) {
  throw "Nap du lieu SQL that bai (exit code: $LASTEXITCODE)."
}

Write-Host "Da khoi tao va reset thanh cong du lieu kiem thu Mua hang (TC01 - TC23) vao DB '$dbName'!" -ForegroundColor Green
