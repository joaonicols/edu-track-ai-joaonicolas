# =============================================================================
# EDUTRACK AI - SERVIDOR REST API NATIVO INTEGRADO AO MICROSOFT SQL SERVER
# =============================================================================
param (
    [int]$Port = 3000,
    [string]$ServerInstance = "localhost\SQLEXPRESS",
    [string]$Database = "EDUTRACK_DB"
)

$ErrorActionPreference = "Continue"

$ConnectionString = "Server=$ServerInstance;Database=$Database;Integrated Security=True;TrustServerCertificate=True;"

function Get-SqlConnection {
    $conn = New-Object System.Data.SqlClient.SqlConnection($ConnectionString)
    $conn.Open()
    return $conn
}

function Hash-Password([string]$password) {
    $sha = [System.Security.Cryptography.SHA256]::Create()
    $bytes = [System.Text.Encoding]::UTF8.GetBytes($password)
    $hashBytes = $sha.ComputeHash($bytes)
    return [BitConverter]::ToString($hashBytes).Replace("-", "").ToLower()
}

function Generate-Token([string]$userId, [string]$email) {
    $raw = $userId + ":::" + $email + ":::" + (Get-Date).Ticks
    $bytes = [System.Text.Encoding]::UTF8.GetBytes($raw)
    return [Convert]::ToBase64String($bytes)
}

function Validate-Token([string]$authHeader) {
    if ([string]::IsNullOrWhiteSpace($authHeader)) {
        return $null
    }
    $token = $authHeader.Replace("Bearer ", "").Trim()
    try {
        $bytes = [Convert]::FromBase64String($token)
        $decoded = [System.Text.Encoding]::UTF8.GetString($bytes)
        $parts = $decoded -split ':::'
        if ($parts.Length -ge 2) {
            return @{
                userId = $parts[0]
                email  = $parts[1]
            }
        }
    } catch {}
    return $null
}

# Inicializacao do HttpListener
$listener = New-Object System.Net.HttpListener
$prefix = "http://localhost:" + $Port + "/"
$listener.Prefixes.Add($prefix)

try {
    $listener.Start()
} catch {
    Write-Host "Erro ao iniciar servidor na porta $Port" -ForegroundColor Red
    exit 1
}

Write-Host "============================================================" -ForegroundColor Cyan
Write-Host "  EDUTRACK AI - SERVIDOR REST API ATIVO                     " -ForegroundColor Green
Write-Host "  URL: $prefix                                              " -ForegroundColor White
Write-Host "  Banco: SQL Server ($ServerInstance / $Database)           " -ForegroundColor Yellow
Write-Host "  Pressione Ctrl+C para encerrar o servidor                 " -ForegroundColor DarkGray
Write-Host "============================================================" -ForegroundColor Cyan

while ($listener.IsListening) {
    $context = $listener.GetContext()
    $request = $context.Request
    $response = $context.Response

    # Headers CORS
    $response.Headers.Add("Access-Control-Allow-Origin", "*")
    $response.Headers.Add("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS")
    $response.Headers.Add("Access-Control-Allow-Headers", "Content-Type, Authorization")
    $response.Headers.Add("Content-Type", "application/json; charset=utf-8")

    if ($request.HttpMethod -eq "OPTIONS") {
        $response.StatusCode = 200
        $response.Close()
        continue
    }

    $urlPath = $request.Url.AbsolutePath.TrimEnd('/')
    if ($urlPath -eq "") { $urlPath = "/" }
    $method = $request.HttpMethod
    $authHeader = $request.Headers["Authorization"]
    $auth = Validate-Token $authHeader

    $bodyJson = $null
    if ($request.HasEntityBody) {
        $reader = New-Object System.IO.StreamReader($request.InputStream, [System.Text.Encoding]::UTF8)
        $bodyText = $reader.ReadToEnd()
        if (-not [string]::IsNullOrWhiteSpace($bodyText)) {
            try {
                $bodyJson = $bodyText | ConvertFrom-Json
            } catch {}
        }
    }

    $responsePayload = @{ success = $false; error = "Endpoint nao encontrado" }
    $statusCode = 404

    try {
        $conn = Get-SqlConnection

        # -----------------------------------------------------------------
        # AUTENTICACAO
        # -----------------------------------------------------------------
        if ($urlPath -eq "/auth/signup" -and $method -eq "POST") {
            if (-not $bodyJson.name -or -not $bodyJson.email -or -not $bodyJson.password) {
                $statusCode = 400
                $responsePayload = @{ success = $false; error = "Nome, e-mail e senha sao obrigatorios." }
            } else {
                $cmdCheck = $conn.CreateCommand()
                $cmdCheck.CommandText = 'SELECT COUNT(*) FROM users WHERE email = @email'
                $cmdCheck.Parameters.AddWithValue("@email", $bodyJson.email.Trim().ToLower()) | Out-Null
                $exists = [int]$cmdCheck.ExecuteScalar()

                if ($exists -gt 0) {
                    $statusCode = 409
                    $responsePayload = @{ success = $false; error = "Este e-mail ja esta cadastrado no sistema." }
                } else {
                    $userId = "usr-" + [Guid]::NewGuid().ToString()
                    $passHash = Hash-Password $bodyJson.password
                    $cmdInsert = $conn.CreateCommand()
                    $cmdInsert.CommandText = 'INSERT INTO users (id, name, email, password_hash) VALUES (@id, @name, @email, @pass)'
                    $cmdInsert.Parameters.AddWithValue("@id", $userId) | Out-Null
                    $cmdInsert.Parameters.AddWithValue("@name", $bodyJson.name.Trim()) | Out-Null
                    $cmdInsert.Parameters.AddWithValue("@email", $bodyJson.email.Trim().ToLower()) | Out-Null
                    $cmdInsert.Parameters.AddWithValue("@pass", $passHash) | Out-Null
                    $cmdInsert.ExecuteNonQuery() | Out-Null

                    $token = Generate-Token $userId $bodyJson.email.Trim().ToLower()
                    $statusCode = 201
                    $responsePayload = @{
                        success = $true
                        user = @{ id = $userId; name = $bodyJson.name.Trim(); email = $bodyJson.email.Trim().ToLower() }
                        token = $token
                    }
                }
            }
        }
        elseif ($urlPath -eq "/auth/login" -and $method -eq "POST") {
            if (-not $bodyJson.email -or -not $bodyJson.password) {
                $statusCode = 400
                $responsePayload = @{ success = $false; error = "E-mail e senha sao obrigatorios." }
            } else {
                $passHash = Hash-Password $bodyJson.password
                $cmdLogin = $conn.CreateCommand()
                $cmdLogin.CommandText = 'SELECT id, name, email FROM users WHERE email = @email AND password_hash = @pass'
                $cmdLogin.Parameters.AddWithValue("@email", $bodyJson.email.Trim().ToLower()) | Out-Null
                $cmdLogin.Parameters.AddWithValue("@pass", $passHash) | Out-Null
                $reader = $cmdLogin.ExecuteReader()

                if ($reader.Read()) {
                    $uId = $reader["id"].ToString()
                    $uName = $reader["name"].ToString()
                    $uEmail = $reader["email"].ToString()
                    $reader.Close()

                    $token = Generate-Token $uId $uEmail
                    $statusCode = 200
                    $responsePayload = @{
                        success = $true
                        user = @{ id = $uId; name = $uName; email = $uEmail }
                        token = $token
                    }
                } else {
                    $reader.Close()
                    $statusCode = 401
                    $responsePayload = @{ success = $false; error = "Credenciais invalidas. Verifique seu e-mail e senha." }
                }
            }
        }
        elseif ($urlPath -eq "/auth/recovery" -and $method -eq "POST") {
            if (-not $bodyJson.email) {
                $statusCode = 400
                $responsePayload = @{ success = $false; error = "E-mail e obrigatorio." }
            } else {
                $cmdRec = $conn.CreateCommand()
                $cmdRec.CommandText = 'SELECT name FROM users WHERE email = @email'
                $cmdRec.Parameters.AddWithValue("@email", $bodyJson.email.Trim().ToLower()) | Out-Null
                $uName = $cmdRec.ExecuteScalar()

                if ($uName) {
                    $statusCode = 200
                    $responsePayload = @{ success = $true; message = "Instrucoes de recuperacao foram enviadas para o e-mail informado." }
                } else {
                    $statusCode = 404
                    $responsePayload = @{ success = $false; error = "E-mail nao encontrado no sistema." }
                }
            }
        }
        elseif ($urlPath -eq "/auth/logout" -and $method -eq "POST") {
            $statusCode = 200
            $responsePayload = @{ success = $true; message = "Sessao encerrada com sucesso." }
        }

        # -----------------------------------------------------------------
        # ROTAS PROTEGIDAS
        # -----------------------------------------------------------------
        elseif ($urlPath.StartsWith("/subjects") -or $urlPath.StartsWith("/academic_tasks") -or $urlPath -eq "/dashboard") {
            if (-not $auth) {
                $statusCode = 401
                $responsePayload = @{ success = $false; error = "Acesso negado. Token de autenticacao nao fornecido ou invalido." }
            } else {
                $currentUserId = $auth.userId

                # --- SUBJECTS ---
                if ($urlPath -eq "/subjects" -and $method -eq "GET") {
                    $cmd = $conn.CreateCommand()
                    $cmd.CommandText = 'SELECT s.id, s.name, s.professor, s.workload, s.description, CONVERT(VARCHAR(10), s.start_date, 120) AS start_date, CONVERT(VARCHAR(10), s.end_date, 120) AS end_date, s.created_at, COUNT(t.id) AS total_tasks, SUM(CASE WHEN t.status = ''completed'' THEN 1 ELSE 0 END) AS completed_tasks FROM subjects s LEFT JOIN academic_tasks t ON s.id = t.subject_id WHERE s.user_id = @userId GROUP BY s.id, s.name, s.professor, s.workload, s.description, s.start_date, s.end_date, s.created_at ORDER BY s.name ASC'
                    $cmd.Parameters.AddWithValue("@userId", $currentUserId) | Out-Null
                    $reader = $cmd.ExecuteReader()
                    $list = @()
                    while ($reader.Read()) {
                        $tot = [int]$reader["total_tasks"]
                        $comp = [int]$reader["completed_tasks"]
                        $prog = if ($tot -gt 0) { [math]::Round(($comp / $tot) * 100, 1) } else { 0.0 }
                        $list += @{
                            id              = $reader["id"].ToString()
                            name            = $reader["name"].ToString()
                            professor       = if ($reader["professor"] -ne [DBNull]::Value) { $reader["professor"].ToString() } else { "" }
                            workload        = [int]$reader["workload"]
                            description     = if ($reader["description"] -ne [DBNull]::Value) { $reader["description"].ToString() } else { "" }
                            start_date      = if ($reader["start_date"] -ne [DBNull]::Value) { $reader["start_date"].ToString() } else { "" }
                            end_date        = if ($reader["end_date"] -ne [DBNull]::Value) { $reader["end_date"].ToString() } else { "" }
                            total_tasks     = $tot
                            completed_tasks = $comp
                            progress        = $prog
                        }
                    }
                    $reader.Close()
                    $statusCode = 200
                    $responsePayload = @{ success = $true; data = $list }
                }
                elseif ($urlPath -eq "/subjects" -and $method -eq "POST") {
                    if (-not $bodyJson.name) {
                        $statusCode = 400
                        $responsePayload = @{ success = $false; error = "Nome da disciplina e obrigatorio." }
                    } else {
                        $subId = "sub-" + [Guid]::NewGuid().ToString().Substring(0, 8)
                        $cmd = $conn.CreateCommand()
                        $cmd.CommandText = 'INSERT INTO subjects (id, user_id, name, professor, workload, description, start_date, end_date) VALUES (@id, @userId, @name, @prof, @workload, @desc, @start, @end)'
                        $cmd.Parameters.AddWithValue("@id", $subId) | Out-Null
                        $cmd.Parameters.AddWithValue("@userId", $currentUserId) | Out-Null
                        $cmd.Parameters.AddWithValue("@name", $bodyJson.name.Trim()) | Out-Null
                        $cmd.Parameters.AddWithValue("@prof", (if ($bodyJson.professor) { $bodyJson.professor.Trim() } else { [DBNull]::Value })) | Out-Null
                        $cmd.Parameters.AddWithValue("@workload", (if ($bodyJson.workload) { [int]$bodyJson.workload } else { 0 })) | Out-Null
                        $cmd.Parameters.AddWithValue("@desc", (if ($bodyJson.description) { $bodyJson.description.Trim() } else { [DBNull]::Value })) | Out-Null
                        $cmd.Parameters.AddWithValue("@start", (if ($bodyJson.start_date) { $bodyJson.start_date } else { [DBNull]::Value })) | Out-Null
                        $cmd.Parameters.AddWithValue("@end", (if ($bodyJson.end_date) { $bodyJson.end_date } else { [DBNull]::Value })) | Out-Null
                        $cmd.ExecuteNonQuery() | Out-Null

                        $statusCode = 201
                        $responsePayload = @{
                            success = $true
                            data = @{
                                id = $subId; name = $bodyJson.name.Trim(); professor = $bodyJson.professor; workload = [int]$bodyJson.workload;
                                total_tasks = 0; completed_tasks = 0; progress = 0.0
                            }
                        }
                    }
                }
                elseif ($urlPath -match '^/subjects/(.+)$' -and $method -eq "PUT") {
                    $subId = $Matches[1]
                    $cmd = $conn.CreateCommand()
                    $cmd.CommandText = 'UPDATE subjects SET name = @name, professor = @prof, workload = @workload, description = @desc, start_date = @start, end_date = @end, updated_at = GETDATE() WHERE id = @id AND user_id = @userId'
                    $cmd.Parameters.AddWithValue("@id", $subId) | Out-Null
                    $cmd.Parameters.AddWithValue("@userId", $currentUserId) | Out-Null
                    $cmd.Parameters.AddWithValue("@name", $bodyJson.name.Trim()) | Out-Null
                    $cmd.Parameters.AddWithValue("@prof", (if ($bodyJson.professor) { $bodyJson.professor.Trim() } else { [DBNull]::Value })) | Out-Null
                    $cmd.Parameters.AddWithValue("@workload", (if ($bodyJson.workload) { [int]$bodyJson.workload } else { 0 })) | Out-Null
                    $cmd.Parameters.AddWithValue("@desc", (if ($bodyJson.description) { $bodyJson.description.Trim() } else { [DBNull]::Value })) | Out-Null
                    $cmd.Parameters.AddWithValue("@start", (if ($bodyJson.start_date) { $bodyJson.start_date } else { [DBNull]::Value })) | Out-Null
                    $cmd.Parameters.AddWithValue("@end", (if ($bodyJson.end_date) { $bodyJson.end_date } else { [DBNull]::Value })) | Out-Null
                    $rows = $cmd.ExecuteNonQuery()

                    if ($rows -gt 0) {
                        $statusCode = 200
                        $responsePayload = @{ success = $true; message = "Disciplina atualizada com sucesso." }
                    } else {
                        $statusCode = 404
                        $responsePayload = @{ success = $false; error = "Disciplina nao encontrada ou nao pertence ao usuario." }
                    }
                }
                elseif ($urlPath -match '^/subjects/(.+)$' -and $method -eq "DELETE") {
                    $subId = $Matches[1]
                    $cmd = $conn.CreateCommand()
                    $cmd.CommandText = 'DELETE FROM subjects WHERE id = @id AND user_id = @userId'
                    $cmd.Parameters.AddWithValue("@id", $subId) | Out-Null
                    $cmd.Parameters.AddWithValue("@userId", $currentUserId) | Out-Null
                    $rows = $cmd.ExecuteNonQuery()

                    if ($rows -gt 0) {
                        $statusCode = 200
                        $responsePayload = @{ success = $true; message = "Disciplina e tarefas vinculadas excluidas com sucesso." }
                    } else {
                        $statusCode = 404
                        $responsePayload = @{ success = $false; error = "Disciplina nao encontrada." }
                    }
                }

                # --- ACADEMIC TASKS ---
                elseif ($urlPath -eq "/academic_tasks" -and $method -eq "GET") {
                    $query = $request.Url.Query
                    $subjectFilter = $null
                    $statusFilter = $null
                    if ($query) {
                        $parsed = [System.Web.HttpUtility]::ParseQueryString($query)
                        $subjectFilter = $parsed["subject_id"]
                        $statusFilter = $parsed["status"]
                    }

                    $sql = 'SELECT t.id, t.subject_id, s.name AS subject_name, t.title, t.description, CONVERT(VARCHAR(10), t.due_date, 120) AS due_date, t.status, t.created_at, DATEDIFF(DAY, CAST(GETDATE() AS DATE), t.due_date) AS days_remaining FROM academic_tasks t INNER JOIN subjects s ON t.subject_id = s.id WHERE t.user_id = @userId'
                    if (-not [string]::IsNullOrWhiteSpace($subjectFilter)) {
                        $sql += ' AND t.subject_id = @subFilter'
                    }
                    if (-not [string]::IsNullOrWhiteSpace($statusFilter)) {
                        $sql += ' AND t.status = @statusFilter'
                    }
                    $sql += ' ORDER BY t.due_date ASC, t.title ASC'

                    $cmd = $conn.CreateCommand()
                    $cmd.CommandText = $sql
                    $cmd.Parameters.AddWithValue("@userId", $currentUserId) | Out-Null
                    if (-not [string]::IsNullOrWhiteSpace($subjectFilter)) {
                        $cmd.Parameters.AddWithValue("@subFilter", $subjectFilter) | Out-Null
                    }
                    if (-not [string]::IsNullOrWhiteSpace($statusFilter)) {
                        $cmd.Parameters.AddWithValue("@statusFilter", $statusFilter) | Out-Null
                    }

                    $reader = $cmd.ExecuteReader()
                    $list = @()
                    while ($reader.Read()) {
                        $list += @{
                            id              = $reader["id"].ToString()
                            subject_id      = $reader["subject_id"].ToString()
                            subject_name    = $reader["subject_name"].ToString()
                            title           = $reader["title"].ToString()
                            description     = if ($reader["description"] -ne [DBNull]::Value) { $reader["description"].ToString() } else { "" }
                            due_date        = $reader["due_date"].ToString()
                            status          = $reader["status"].ToString()
                            days_remaining  = [int]$reader["days_remaining"]
                        }
                    }
                    $reader.Close()
                    $statusCode = 200
                    $responsePayload = @{ success = $true; data = $list }
                }
                elseif ($urlPath -eq "/academic_tasks" -and $method -eq "POST") {
                    if (-not $bodyJson.title -or -not $bodyJson.subject_id -or -not $bodyJson.due_date) {
                        $statusCode = 400
                        $responsePayload = @{ success = $false; error = "Titulo, disciplina e data de entrega sao obrigatorios." }
                    } else {
                        $cmdSub = $conn.CreateCommand()
                        $cmdSub.CommandText = 'SELECT COUNT(*) FROM subjects WHERE id = @subId AND user_id = @userId'
                        $cmdSub.Parameters.AddWithValue("@subId", $bodyJson.subject_id) | Out-Null
                        $cmdSub.Parameters.AddWithValue("@userId", $currentUserId) | Out-Null
                        $subExists = [int]$cmdSub.ExecuteScalar()

                        if ($subExists -eq 0) {
                            $statusCode = 403
                            $responsePayload = @{ success = $false; error = "Disciplina selecionada nao pertence ao usuario." }
                        } else {
                            $taskId = "tsk-" + [Guid]::NewGuid().ToString().Substring(0, 8)
                            $status = if ($bodyJson.status -in @("pending", "in_progress", "completed")) { $bodyJson.status } else { "pending" }

                            $cmd = $conn.CreateCommand()
                            $cmd.CommandText = 'INSERT INTO academic_tasks (id, user_id, subject_id, title, description, due_date, status) VALUES (@id, @userId, @subId, @title, @desc, @due, @status)'
                            $cmd.Parameters.AddWithValue("@id", $taskId) | Out-Null
                            $cmd.Parameters.AddWithValue("@userId", $currentUserId) | Out-Null
                            $cmd.Parameters.AddWithValue("@subId", $bodyJson.subject_id) | Out-Null
                            $cmd.Parameters.AddWithValue("@title", $bodyJson.title.Trim()) | Out-Null
                            $cmd.Parameters.AddWithValue("@desc", (if ($bodyJson.description) { $bodyJson.description.Trim() } else { [DBNull]::Value })) | Out-Null
                            $cmd.Parameters.AddWithValue("@due", $bodyJson.due_date) | Out-Null
                            $cmd.Parameters.AddWithValue("@status", $status) | Out-Null
                            $cmd.ExecuteNonQuery() | Out-Null

                            $statusCode = 201
                            $responsePayload = @{
                                success = $true
                                data = @{ id = $taskId; title = $bodyJson.title; subject_id = $bodyJson.subject_id; due_date = $bodyJson.due_date; status = $status }
                            }
                        }
                    }
                }
                elseif ($urlPath -match '^/academic_tasks/(.+)$' -and $method -eq "PUT") {
                    $taskId = $Matches[1]
                    $sql = 'UPDATE academic_tasks SET updated_at = GETDATE()'
                    $cmd = $conn.CreateCommand()
                    $cmd.Parameters.AddWithValue("@id", $taskId) | Out-Null
                    $cmd.Parameters.AddWithValue("@userId", $currentUserId) | Out-Null

                    if ($bodyJson.title) {
                        $sql += ', title = @title'
                        $cmd.Parameters.AddWithValue("@title", $bodyJson.title.Trim()) | Out-Null
                    }
                    if ($bodyJson.subject_id) {
                        $sql += ', subject_id = @subId'
                        $cmd.Parameters.AddWithValue("@subId", $bodyJson.subject_id) | Out-Null
                    }
                    if ($bodyJson.description -ne $null) {
                        $sql += ', description = @desc'
                        $cmd.Parameters.AddWithValue("@desc", $bodyJson.description.Trim()) | Out-Null
                    }
                    if ($bodyJson.due_date) {
                        $sql += ', due_date = @due'
                        $cmd.Parameters.AddWithValue("@due", $bodyJson.due_date) | Out-Null
                    }
                    if ($bodyJson.status -and $bodyJson.status -in @("pending", "in_progress", "completed")) {
                        $sql += ', status = @status'
                        $cmd.Parameters.AddWithValue("@status", $bodyJson.status) | Out-Null
                    }
                    $sql += ' WHERE id = @id AND user_id = @userId'
                    $cmd.CommandText = $sql
                    $rows = $cmd.ExecuteNonQuery()

                    if ($rows -gt 0) {
                        $statusCode = 200
                        $responsePayload = @{ success = $true; message = "Tarefa atualizada com sucesso." }
                    } else {
                        $statusCode = 404
                        $responsePayload = @{ success = $false; error = "Tarefa nao encontrada." }
                    }
                }
                elseif ($urlPath -match '^/academic_tasks/(.+)$' -and $method -eq "DELETE") {
                    $taskId = $Matches[1]
                    $cmd = $conn.CreateCommand()
                    $cmd.CommandText = 'DELETE FROM academic_tasks WHERE id = @id AND user_id = @userId'
                    $cmd.Parameters.AddWithValue("@id", $taskId) | Out-Null
                    $cmd.Parameters.AddWithValue("@userId", $currentUserId) | Out-Null
                    $rows = $cmd.ExecuteNonQuery()

                    if ($rows -gt 0) {
                        $statusCode = 200
                        $responsePayload = @{ success = $true; message = "Tarefa excluida com sucesso." }
                    } else {
                        $statusCode = 404
                        $responsePayload = @{ success = $false; error = "Tarefa nao encontrada." }
                    }
                }

                # --- DASHBOARD ---
                elseif ($urlPath -eq "/dashboard" -and $method -eq "GET") {
                    $cmdUser = $conn.CreateCommand()
                    $cmdUser.CommandText = 'SELECT name FROM users WHERE id = @userId'
                    $cmdUser.Parameters.AddWithValue("@userId", $currentUserId) | Out-Null
                    $studentName = $cmdUser.ExecuteScalar()

                    $cmdSum = $conn.CreateCommand()
                    $cmdSum.CommandText = 'SELECT (SELECT COUNT(*) FROM subjects WHERE user_id = @userId) AS total_subjects, (SELECT COUNT(*) FROM academic_tasks WHERE user_id = @userId) AS total_tasks, (SELECT COUNT(*) FROM academic_tasks WHERE user_id = @userId AND status = ''pending'') AS pending_tasks, (SELECT COUNT(*) FROM academic_tasks WHERE user_id = @userId AND status = ''in_progress'') AS in_progress_tasks, (SELECT COUNT(*) FROM academic_tasks WHERE user_id = @userId AND status = ''completed'') AS completed_tasks'
                    $cmdSum.Parameters.AddWithValue("@userId", $currentUserId) | Out-Null
                    $readerSum = $cmdSum.ExecuteReader()
                    $summary = @{}
                    if ($readerSum.Read()) {
                        $summary = @{
                            total_subjects    = [int]$readerSum["total_subjects"]
                            total_tasks       = [int]$readerSum["total_tasks"]
                            pending_tasks     = [int]$readerSum["pending_tasks"]
                            in_progress_tasks = [int]$readerSum["in_progress_tasks"]
                            completed_tasks   = [int]$readerSum["completed_tasks"]
                        }
                    }
                    $readerSum.Close()

                    $cmdProg = $conn.CreateCommand()
                    $cmdProg.CommandText = 'SELECT s.id, s.name, s.workload, COUNT(t.id) AS total_tasks, SUM(CASE WHEN t.status = ''completed'' THEN 1 ELSE 0 END) AS completed_tasks FROM subjects s LEFT JOIN academic_tasks t ON s.id = t.subject_id WHERE s.user_id = @userId GROUP BY s.id, s.name, s.workload ORDER BY s.name ASC'
                    $cmdProg.Parameters.AddWithValue("@userId", $currentUserId) | Out-Null
                    $readerProg = $cmdProg.ExecuteReader()
                    $progressList = @()
                    while ($readerProg.Read()) {
                        $tot = [int]$readerProg["total_tasks"]
                        $comp = [int]$readerProg["completed_tasks"]
                        $pct = if ($tot -gt 0) { [math]::Round(($comp / $tot) * 100, 1) } else { 0.0 }
                        $progressList += @{
                            id              = $readerProg["id"].ToString()
                            name            = $readerProg["name"].ToString()
                            workload        = [int]$readerProg["workload"]
                            total_tasks     = $tot
                            completed_tasks = $comp
                            progress        = $pct
                        }
                    }
                    $readerProg.Close()

                    $cmdUp = $conn.CreateCommand()
                    $cmdUp.CommandText = 'SELECT TOP 5 t.id, t.title, s.name AS subject_name, CONVERT(VARCHAR(10), t.due_date, 120) AS due_date, t.status, DATEDIFF(DAY, CAST(GETDATE() AS DATE), t.due_date) AS days_remaining FROM academic_tasks t INNER JOIN subjects s ON t.subject_id = s.id WHERE t.user_id = @userId AND t.status != ''completed'' ORDER BY t.due_date ASC'
                    $cmdUp.Parameters.AddWithValue("@userId", $currentUserId) | Out-Null
                    $readerUp = $cmdUp.ExecuteReader()
                    $upcomingList = @()
                    while ($readerUp.Read()) {
                        $upcomingList += @{
                            id             = $readerUp["id"].ToString()
                            title          = $readerUp["title"].ToString()
                            subject_name   = $readerUp["subject_name"].ToString()
                            due_date       = $readerUp["due_date"].ToString()
                            status         = $readerUp["status"].ToString()
                            days_remaining = [int]$readerUp["days_remaining"]
                        }
                    }
                    $readerUp.Close()

                    $statusCode = 200
                    $responsePayload = @{
                        success = $true
                        data = @{
                            student_name     = $studentName
                            summary          = $summary
                            subject_progress = $progressList
                            upcoming_tasks   = $upcomingList
                        }
                    }
                }
            }
        }

        $conn.Close()
    } catch {
        $err = $_.Exception.Message
        $statusCode = 500
        $responsePayload = @{ success = $false; error = "Erro no banco: $err" }
        Write-Host "Erro na requisicao: $err" -ForegroundColor Red
    }

    $response.StatusCode = $statusCode
    $jsonString = $responsePayload | ConvertTo-Json -Depth 6
    $buffer = [System.Text.Encoding]::UTF8.GetBytes($jsonString)
    $response.ContentLength64 = $buffer.Length
    $response.OutputStream.Write($buffer, 0, $buffer.Length)
    $response.Close()
}
