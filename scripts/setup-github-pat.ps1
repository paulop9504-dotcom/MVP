# MVP GitHub PAT 설정 — gh CLI 로그인 후 .env.local 자동 작성
$ErrorActionPreference = "Stop"
$root = Split-Path $PSScriptRoot -Parent
$envFile = Join-Path $root ".env.local"

$repo = "paulop9504-dotcom/MVP"
$login = "paulop9504-dotcom"

Write-Host "MVP GitHub 연결 설정" -ForegroundColor Cyan
Write-Host "레포: $repo"
Write-Host ""

$gh = Get-Command gh -ErrorAction SilentlyContinue
if (-not $gh) {
  Write-Host "gh CLI 없음. 수동 설정:" -ForegroundColor Yellow
  Write-Host "1. https://github.com/settings/tokens → repo 권한 PAT 생성"
  Write-Host "2. .env.local 에 GITHUB_PAT=... 붙여넣기"
  exit 1
}

gh auth status *> $null
if ($LASTEXITCODE -ne 0) {
  Write-Host "GitHub 로그인 필요. 브라우저가 열립니다..." -ForegroundColor Yellow
  gh auth login -h github.com -p https -w -s repo
}

$token = gh auth token 2>$null
if (-not $token) {
  Write-Host "토큰을 가져오지 못했습니다." -ForegroundColor Red
  exit 1
}

$lines = @(
  "# MVP GitHub — auto-generated",
  "GITHUB_PAT=$token",
  "GITHUB_DEFAULT_REPO=$repo",
  "GITHUB_LOGIN=$login"
)

Set-Content -Path $envFile -Value ($lines -join "`n") -Encoding UTF8
Write-Host "✓ .env.local 저장됨" -ForegroundColor Green
Write-Host "다음: npm run dev -- -p 3001 후 http://localhost:3001/api/auth/github/bootstrap"
