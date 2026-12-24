# Ledger ERP Lite — GitHub par upload (Windows PowerShell)
# Chalane ka tareeqa:
#   cd "C:\Users\<aap>\Desktop\<folder>\ledger-erp-lite"
#   powershell -ExecutionPolicy Bypass -File .\scripts\push-to-github.ps1

$ErrorActionPreference = "Stop"

Write-Host ""
Write-Host "  Ledger ERP Lite - GitHub upload" -ForegroundColor Cyan
Write-Host "  -------------------------------" -ForegroundColor DarkGray

# 1. Project root = is script ke ek folder upar
$root = Split-Path -Parent (Split-Path -Parent $MyInvocation.MyCommand.Path)
Set-Location $root
Write-Host "  Folder : $root"

if (-not (Test-Path (Join-Path $root "package.json"))) {
  Write-Host "  ERROR: package.json nahi mila. Is script ko project folder ke andar rakhein." -ForegroundColor Red
  exit 1
}

# 2. Git available?
if (-not (Get-Command git -ErrorAction SilentlyContinue)) {
  Write-Host "  ERROR: git install nahi hai -> https://git-scm.com/download/win" -ForegroundColor Red
  exit 1
}

# 3. Repo init (idempotent)
if (-not (Test-Path (Join-Path $root ".git"))) {
  Write-Host "  git init ..." -ForegroundColor DarkGray
  git init | Out-Null
}

# Git identity (agar set na ho)
if (-not (git config user.email)) {
  $mail = Read-Host "  Git email (GitHub wala)"
  git config user.email $mail
  $name = Read-Host "  Git name (e.g. Muhammad Haroon)"
  git config user.name $name
}

# 4. Branch + commit
git branch -M main | Out-Null
git add .
$staged = git diff --cached --name-only
if ($staged) {
  git commit -m "Ledger ERP Lite - modular ERP front-end (Project 5 of 13 | MERN Stack | Ledger Family)" | Out-Null
  Write-Host "  commit done" -ForegroundColor Green
} else {
  Write-Host "  kuch naya nahi tha, purana commit use ho raha hai" -ForegroundColor Yellow
}

# 5. Username -> repo URL
$current = (git remote get-url origin 2>$null)
$defaultUser = ""
if ($current -match "github\.com[:/]([^/]+)/") { $defaultUser = $Matches[1] }

$user = Read-Host "  GitHub username$(if ($defaultUser) { " [$defaultUser]" } else { "" })"
if (-not $user) { $user = $defaultUser }
if (-not $user) {
  Write-Host "  ERROR: username zaroori hai." -ForegroundColor Red
  exit 1
}

$repo = Read-Host "  Repo name [ledger-erp-lite]"
if (-not $repo) { $repo = "ledger-erp-lite" }

$url = "https://github.com/$user/$repo.git"

if ($current) { git remote remove origin | Out-Null }
git remote add origin $url
Write-Host "  remote : $url"

# 6. Push
Write-Host ""
Write-Host "  push ho raha hai..." -ForegroundColor Cyan
git push -u origin main

Write-Host ""
Write-Host "  DONE  -> $url" -ForegroundColor Green
Write-Host "  Agar password maange: GitHub password nahi, Personal Access Token daalein" -ForegroundColor Yellow
Write-Host "    GitHub > Settings > Developer settings > Tokens (classic) > scope: repo" -ForegroundColor DarkGray
Write-Host ""
Write-Host "  Live site (GitHub Pages):" -ForegroundColor Cyan
Write-Host "    git checkout -b gh-pages ; git push origin gh-pages" -ForegroundColor DarkGray
Write-Host "    Repo > Settings > Pages > Branch: gh-pages > Save" -ForegroundColor DarkGray
Write-Host ""
