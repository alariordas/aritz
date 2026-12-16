@echo off
setlocal EnableExtensions
cd /d "%~dp0"

echo ==========================================
echo   Actualizando repositorio Git
echo ==========================================
echo.

where git >nul 2>nul
if errorlevel 1 (
  echo ERROR: Git no esta instalado o no esta en PATH.
  pause
  exit /b 1
)

git rev-parse --is-inside-work-tree >nul 2>nul
if errorlevel 1 (
  echo ERROR: Esta carpeta no es un repositorio Git.
  pause
  exit /b 1
)

echo [1/4] Guardando cambios locales (si hay)...
git add -A
git diff --cached --quiet
if errorlevel 1 (
  git commit -m "Auto update %date% %time%"
) else (
  echo No hay cambios locales para commitear.
)

echo.
echo [2/4] Descargando cambios remotos...
git pull --rebase
if errorlevel 1 (
  echo.
  echo ERROR al hacer pull/rebase. Revisa conflictos o la conexion.
  pause
  exit /b 1
)

echo.
echo [3/4] Subiendo cambios...
git push
if errorlevel 1 (
  echo.
  echo ERROR al hacer push. Revisa credenciales o permisos.
  pause
  exit /b 1
)

echo.
echo [4/4] Estado final:
git status --short --branch

echo.
echo ==========================================
echo   Actualizacion completada.
echo ==========================================
pause
