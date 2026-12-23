# One-click launcher for SPECIAL-SENSE-AI v2.0.0
# Starts Ollama (11434), FastAPI backend (8080), and Vite frontend (3000)

$ErrorActionPreference = "SilentlyContinue"
$Root = Split-Path -Parent $MyInvocation.MyCommand.Path

function Test-PortListening([int]$Port) {
    $conn = Get-NetTCPConnection -LocalPort $Port -State Listen -ErrorAction SilentlyContinue
    return [bool]$conn
}

# 1. Ollama (11434)
if (-not (Test-PortListening 11434)) {
    $ollamaExe = Join-Path $env:LOCALAPPDATA "Programs\Ollama\ollama.exe"
    if (-not (Test-Path $ollamaExe)) { $ollamaExe = "ollama" }
    Write-Host "[1/3] Starting Ollama on http://127.0.0.1:11434 (OLLAMA_ORIGINS='*')..." -ForegroundColor Cyan
    Start-Process -FilePath "powershell" -ArgumentList "-NoExit", "-Command", "`$env:OLLAMA_ORIGINS='*'; & '$ollamaExe' serve" -WorkingDirectory $Root
} else {
    Write-Host "[1/3] Ollama already listening on port 11434 (skipped)." -ForegroundColor Green
}

# 2. FastAPI Backend (8080)
if (-not (Test-PortListening 8080)) {
    Write-Host "[2/3] Starting FastAPI backend on http://127.0.0.1:8080..." -ForegroundColor Cyan
    Start-Process -FilePath "powershell" -ArgumentList "-NoExit", "-Command", "cd '$Root'; python -m uvicorn backend.main:app --host 127.0.0.1 --port 8080" -WorkingDirectory $Root
} else {
    Write-Host "[2/3] FastAPI backend already listening on port 8080 (skipped)." -ForegroundColor Green
}

# 3. Vite Frontend (3000)
if (-not (Test-PortListening 3000)) {
    Write-Host "[3/3] Starting Vite frontend on http://localhost:3000..." -ForegroundColor Cyan
    Start-Process -FilePath "powershell" -ArgumentList "-NoExit", "-Command", "cd '$Root'; npm run dev" -WorkingDirectory $Root
} else {
    Write-Host "[3/3] Vite frontend already listening on port 3000 (skipped)." -ForegroundColor Green
}

Write-Host ""
Write-Host "SPECIAL-SENSE-AI v2.0.0 Live URLs:" -ForegroundColor Yellow
Write-Host "  Frontend UI : http://localhost:3000"
Write-Host "  Backend API : http://127.0.0.1:8080  (Docs: http://127.0.0.1:8080/docs)"
Write-Host "  Ollama LLM  : http://127.0.0.1:11434"
