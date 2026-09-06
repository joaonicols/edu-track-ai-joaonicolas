@echo off
chcp 65001 >nul
title EduTrack AI — Inicializador do Sistema

echo =========================================================================
echo       EDUTRACK AI — ASSISTENTE EDUCACIONAL PERSONALIZADO
echo =========================================================================
echo.
echo [1/3] Verificando e inicializando banco de dados no SQL Server (EDUTRACK_DB)...
powershell -ExecutionPolicy Bypass -File "%~dp0setup_db.ps1"
if %ERRORLEVEL% NEQ 0 (
    echo [AVISO] Ocorreu uma inconsistência no banco de dados. O sistema funcionará com armazenamento local de segurança.
)

echo.
echo [2/3] Iniciando Servidor REST API do SQL Server na porta 3000...
start "EduTrack AI — API REST (SQL Server)" powershell -NoExit -ExecutionPolicy Bypass -File "%~dp0server.ps1"

timeout /t 2 >nul

echo.
echo [3/3] Abrindo o EduTrack AI no seu navegador padrão...
start "" "%~dp0index.html"

echo.
echo =========================================================================
echo   SISTEMA INICIALIZADO COM SUCESSO!
echo   • URL do Frontend: index.html (Navegador)
echo   • API REST do SQL Server: http://localhost:3000/
echo   • Banco de Dados: localhost\SQLEXPRESS / EDUTRACK_DB (SSMS)
echo   • Usuário de Demonstração: estudante@edutrack.ai
echo   • Senha de Demonstração:   123456
echo =========================================================================
echo Pressione qualquer tecla para fechar esta janela...
pause >nul
