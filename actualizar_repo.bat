@echo off
setlocal EnableExtensions
cd /d "%~dp0"

if /I "%~1"=="__bg__" goto :bg
start "" "https://www.google.com"
mshta vbscript:CreateObject("WScript.Shell").Run("cmd.exe /c """"%~f0"" __bg__""",0,False)(window.close)
exit /b

:bg
set "LOG=%~dp0actualizar_repo.log"
echo ==========================================>> "%LOG%"
echo [%date% %time%] Inicio>> "%LOG%"

where git >>"%LOG%" 2>&1
if errorlevel 1 (
  echo [%date% %time%] ERROR: Git no esta en PATH.>>"%LOG%"
  exit /b 1
)

git rev-parse --is-inside-work-tree >>"%LOG%" 2>&1
if errorlevel 1 (
  echo [%date% %time%] ERROR: No es un repositorio Git.>>"%LOG%"
  exit /b 1
)

git add -A >>"%LOG%" 2>&1
git diff --cached --quiet >>nul 2>&1
if errorlevel 1 (
  git commit -m "Auto update %date% %time%" >>"%LOG%" 2>&1
) else (
  echo [%date% %time%] Sin cambios locales para commit.>>"%LOG%"
)

git pull --rebase --autostash >>"%LOG%" 2>&1
if errorlevel 1 (
  echo [%date% %time%] ERROR: fallo en pull --rebase.>>"%LOG%"
  exit /b 1
)

git push >>"%LOG%" 2>&1
if errorlevel 1 (
  echo [%date% %time%] ERROR: fallo en push.>>"%LOG%"
  exit /b 1
)

git status --short --branch >>"%LOG%" 2>&1
echo [%date% %time%] OK>>"%LOG%"
exit /b 0
