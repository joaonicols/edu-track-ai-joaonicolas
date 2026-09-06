# setup_db.ps1 - Script de Inicialização da Base EDUTRACK_DB no SQL Server
$server = "localhost\SQLEXPRESS"
$scriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$schemaFile = Join-Path $scriptDir "database\schema.sql"
$seedFile = Join-Path $scriptDir "database\seed.sql"

Write-Host "==========================================================" -ForegroundColor Cyan
Write-Host "  INICIALIZANDO EDUTRACK_DB NO SQL SERVER ($server)  " -ForegroundColor Cyan
Write-Host "==========================================================" -ForegroundColor Cyan

try {
    # 1. Executar Schema
    Write-Host "[1/2] Aplicando database/schema.sql..." -ForegroundColor Yellow
    $connMaster = New-Object System.Data.SqlClient.SqlConnection("Server=$server;Database=master;Integrated Security=True;TrustServerCertificate=True;")
    $connMaster.Open()
    
    $schemaText = Get-Content $schemaFile -Raw -Encoding UTF8
    $batches = $schemaText -split '(?im)^\s*GO\s*$'
    foreach ($b in $batches) {
        $trimmed = $b.Trim()
        if ($trimmed.Length -gt 0) {
            $cmd = $connMaster.CreateCommand()
            $cmd.CommandText = $trimmed
            $cmd.ExecuteNonQuery() | Out-Null
        }
    }
    $connMaster.Close()
    Write-Host "  -> Schema aplicado com sucesso!" -ForegroundColor Green

    # 2. Executar Seed
    Write-Host "[2/2] Aplicando database/seed.sql..." -ForegroundColor Yellow
    $connDb = New-Object System.Data.SqlClient.SqlConnection("Server=$server;Database=EDUTRACK_DB;Integrated Security=True;TrustServerCertificate=True;")
    $connDb.Open()
    
    $seedText = Get-Content $seedFile -Raw -Encoding UTF8
    $seedBatches = $seedText -split '(?im)^\s*GO\s*$'
    foreach ($b in $seedBatches) {
        $trimmed = $b.Trim()
        if ($trimmed.Length -gt 0) {
            $cmd = $connDb.CreateCommand()
            $cmd.CommandText = $trimmed
            $cmd.ExecuteNonQuery() | Out-Null
        }
    }
    
    # 3. Conferência de Contagens
    $cmdCheck = $connDb.CreateCommand()
    $cmdCheck.CommandText = "SELECT (SELECT COUNT(*) FROM users) AS u, (SELECT COUNT(*) FROM subjects) AS s, (SELECT COUNT(*) FROM academic_tasks) AS t"
    $reader = $cmdCheck.ExecuteReader()
    if ($reader.Read()) {
        $usersCount = $reader['u']
        $subjectsCount = $reader['s']
        $tasksCount = $reader['t']
        Write-Host "==========================================================" -ForegroundColor Cyan
        Write-Host "  SUCESSO! TABELAS CRIADAS E CARREGADAS:                  " -ForegroundColor Green
        Write-Host "  -> Usuarios:     $usersCount" -ForegroundColor White
        Write-Host "  -> Disciplinas:  $subjectsCount" -ForegroundColor White
        Write-Host "  -> Tarefas:      $tasksCount" -ForegroundColor White
        Write-Host "==========================================================" -ForegroundColor Cyan
    }
    $connDb.Close()
} catch {
    Write-Host "ERRO AO CONFIGURAR BANCO DE DADOS: $_" -ForegroundColor Red
    exit 1
}
