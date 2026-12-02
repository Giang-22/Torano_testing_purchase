$ErrorActionPreference = 'Stop'
Set-Location $PSScriptRoot

docker compose up -d mysql | Out-Null

$deadline = (Get-Date).AddSeconds(90)
while ((Get-Date) -lt $deadline) {
  $health = docker inspect -f '{{.State.Health.Status}}' torano-mysql 2>$null
  if ($health -eq 'healthy') {
    break
  }
  Start-Sleep -Seconds 2
}

$healthFinal = docker inspect -f '{{.State.Health.Status}}' torano-mysql 2>$null
if ($healthFinal -ne 'healthy') {
  throw "MySQL container (torano-mysql) chua san sang. Hay kiem tra Docker Desktop."
}

$pids = Get-NetTCPConnection -LocalPort 8080 -State Listen -ErrorAction SilentlyContinue |
  Select-Object -ExpandProperty OwningProcess -Unique |
  Where-Object { $_ -gt 0 }

if ($pids) {
  foreach ($procId in $pids) {
    Stop-Process -Id $procId -Force -ErrorAction SilentlyContinue
  }
  Start-Sleep -Milliseconds 500
}

& "$PSScriptRoot\mvnw.cmd" spring-boot:run
