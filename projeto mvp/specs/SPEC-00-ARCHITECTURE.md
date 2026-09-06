# OpenSpec — SPEC-00: Arquitetura Geral do Sistema EduTrack AI

## 1. Nome da Funcionalidade
Arquitetura Geral e Modelo Relacional de Dados do Sistema EduTrack AI.

## 2. Objetivo
Estabelecer a fundação arquitetural, o modelo relacional de banco de dados no Microsoft SQL Server, os padrões de comunicação REST API, as convenções de nomenclatura técnica e a segregação de responsabilidades entre Frontend, Backend e Camada de Análise em Python.

## 3. Problema Resolvido
Evitar inconsistência de dados, falta de integridade referencial entre estudantes, disciplinas e tarefas, duplicidade de código e vulnerabilidades de segurança entre usuários diferentes.

## 4. Dados Necessários
Entidades centrais do sistema:
- `users` (estudantes registrados);
- `subjects` (disciplinas cadastradas por cada estudante);
- `academic_tasks` (tarefas e atividades acadêmicas vinculadas às disciplinas e ao estudante).

## 5. Estrutura dos Dados (SQL Server / SSMS)
```sql
-- Entidade USERS
CREATE TABLE users (
    id VARCHAR(50) NOT NULL PRIMARY KEY,
    name NVARCHAR(100) NOT NULL,
    email NVARCHAR(150) NOT NULL UNIQUE,
    password_hash NVARCHAR(255) NOT NULL,
    created_at DATETIME NOT NULL DEFAULT GETDATE(),
    updated_at DATETIME NOT NULL DEFAULT GETDATE()
);

-- Entidade SUBJECTS
CREATE TABLE subjects (
    id VARCHAR(50) NOT NULL PRIMARY KEY,
    user_id VARCHAR(50) NOT NULL,
    name NVARCHAR(100) NOT NULL,
    professor NVARCHAR(100) NULL,
    workload INT NOT NULL DEFAULT 0,
    description NVARCHAR(500) NULL,
    start_date DATE NULL,
    end_date DATE NULL,
    created_at DATETIME NOT NULL DEFAULT GETDATE(),
    updated_at DATETIME NOT NULL DEFAULT GETDATE(),
    CONSTRAINT FK_subjects_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Entidade ACADEMIC_TASKS
CREATE TABLE academic_tasks (
    id VARCHAR(50) NOT NULL PRIMARY KEY,
    user_id VARCHAR(50) NOT NULL,
    subject_id VARCHAR(50) NOT NULL,
    title NVARCHAR(150) NOT NULL,
    description NVARCHAR(1000) NULL,
    due_date DATE NOT NULL,
    status NVARCHAR(20) NOT NULL DEFAULT 'pending', -- 'pending', 'in_progress', 'completed'
    created_at DATETIME NOT NULL DEFAULT GETDATE(),
    updated_at DATETIME NOT NULL DEFAULT GETDATE(),
    CONSTRAINT FK_tasks_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE NO ACTION,
    CONSTRAINT FK_tasks_subject FOREIGN KEY (subject_id) REFERENCES subjects(id) ON DELETE CASCADE,
    CONSTRAINT CK_tasks_status CHECK (status IN ('pending', 'in_progress', 'completed'))
);
```

## 6. Regras de Negócio
1. **Isolamento por Usuário**: Todo registro de `subjects` e `academic_tasks` pertence obrigatoriamente a um `users.id`.
2. **Nomenclatura**: Banco de dados e endpoints em inglês (`snake_case`). Interface do usuário em português brasileiro.
3. **Integridade em Cascata**: Ao excluir uma disciplina, todas as tarefas associadas são removidas automaticamente pelo banco.
4. **Segurança**: O frontend nunca dita livremente o `user_id`; este é sempre extraído do token de autenticação no backend.

## 7. Entradas
Requisições HTTP REST com JSON e cabeçalho `Authorization: Bearer <token>`.

## 8. Saídas
Respostas HTTP padronizadas em JSON (`{ success: true, data: ... }` ou `{ success: false, error: ... }`).

## 9. Validações
- Chaves primárias UUID/GUID não nulas;
- Unicidade de e-mail na tabela `users`;
- Validação de formato de datas (ISO 8601 `YYYY-MM-DD`);
- Validação dos status permitidos (`pending`, `in_progress`, `completed`).

## 10. Casos de Erro
- Conexão recusada ao SQL Server (`localhost\SQLEXPRESS`);
- Violação de chave estrangeira (tentativa de vincular tarefa a disciplina inexistente);
- Tentativa de acesso a recursos pertencentes a outro usuário (HTTP 403 Forbidden).

## 11. Alterações no Frontend
Implementação de camadas modulares: `services/api.js`, `context/AuthContext.jsx`, componentes atômicos e páginas dedicadas.

## 12. Alterações no Backend
Servidor REST em PowerShell (`server.ps1`) com conexão ADO.NET (`System.Data.SqlClient`) na base `EDUTRACK_DB`.

## 13. Alterações no Python
Módulos `analyzer.py` e `insights.py` para processar métricas analíticas e prioridades.

## 14. Testes
- Script de teste de conectividade e DDL com SQL Server;
- Testes unitários em Python;
- Teste de fluxo completo do usuário no frontend.
