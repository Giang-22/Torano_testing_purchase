$ErrorActionPreference = 'Stop'

$sqlFile = Join-Path $PSScriptRoot 'purchase_preconditions.sql'
if (-not (Test-Path $sqlFile)) {
  throw "Khong tim thay file SQL: $sqlFile"
}

$dockerCmd = Get-Command docker -ErrorAction SilentlyContinue
$dockerExe = if ($dockerCmd) { $dockerCmd.Source } else { 'C:\Program Files\Docker\Docker\resources\bin\docker.exe' }
if (-not (Test-Path $dockerExe)) {
  throw "Khong tim thay docker.exe. Hay kiem tra Docker Desktop."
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

$containerStatus = & $dockerExe inspect -f '{{.State.Running}}' torano-mysql 2>$null
if ($containerStatus -ne 'true') {
  Push-Location (Join-Path $PSScriptRoot '..\..\backend')
  try {
    & $dockerExe compose up -d mysql | Out-Null
  } finally {
    Pop-Location
  }

  $deadline = (Get-Date).AddSeconds(60)
  while ((Get-Date) -lt $deadline) {
    $health = & $dockerExe inspect -f '{{.State.Health.Status}}' torano-mysql 2>$null
    if ($health -eq 'healthy') { break }
    Start-Sleep -Seconds 2
  }
}

$cmdLine = "`"$dockerExe`" exec -i torano-mysql mysql --default-character-set=utf8mb4 `"-u$dbUser`" `"-p$dbPass`" `"$dbName`" < `"$sqlFile`""
cmd.exe /c $cmdLine

if ($LASTEXITCODE -ne 0) {
  throw "Nap du lieu SQL that bai (exit code: $LASTEXITCODE)."
}

Write-Host "Da khoi tao va reset thanh cong du lieu kiem thu Mua hang (TC01 - TC23) vao DB '$dbName'!" -ForegroundColor Green
