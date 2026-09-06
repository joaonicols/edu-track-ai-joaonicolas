-- =========================================================================
-- SISTEMA: EDUTRACK AI — ASSISTENTE EDUCACIONAL PERSONALIZADO
-- BANCO DE DADOS: MICROSOFT SQL SERVER 2016+ / 2022+ / 2025 EXPRESS
-- COMPATIBILIDADE: SQL SERVER MANAGEMENT STUDIO (SSMS) & ADO.NET
-- SCRIPT DDL: CRIAÇÃO DA BASE E TABELAS RELACIONAIS
-- =========================================================================

-- 1. Criação do Banco de Dados EDUTRACK_DB (se não existir)
IF NOT EXISTS (SELECT name FROM sys.databases WHERE name = 'EDUTRACK_DB')
BEGIN
    CREATE DATABASE EDUTRACK_DB;
    PRINT 'Banco de dados EDUTRACK_DB criado com sucesso.';
END
ELSE
BEGIN
    PRINT 'Banco de dados EDUTRACK_DB já existe.';
END
GO

USE EDUTRACK_DB;
GO

-- 2. Limpeza de Tabelas Existentes (ordem inversa de dependência para execução limpa)
IF OBJECT_ID('academic_tasks', 'U') IS NOT NULL 
BEGIN
    DROP TABLE academic_tasks;
    PRINT 'Tabela academic_tasks removida.';
END
GO

IF OBJECT_ID('subjects', 'U') IS NOT NULL 
BEGIN
    DROP TABLE subjects;
    PRINT 'Tabela subjects removida.';
END
GO

IF OBJECT_ID('users', 'U') IS NOT NULL 
BEGIN
    DROP TABLE users;
    PRINT 'Tabela users removida.';
END
GO

-- =========================================================================
-- TABELA 1: USERS (Estudantes Cadastrados)
-- =========================================================================
CREATE TABLE users (
    id VARCHAR(50) NOT NULL,
    name NVARCHAR(100) NOT NULL,
    email NVARCHAR(150) NOT NULL,
    password_hash NVARCHAR(255) NOT NULL,
    created_at DATETIME NOT NULL CONSTRAINT DF_users_created_at DEFAULT GETDATE(),
    updated_at DATETIME NOT NULL CONSTRAINT DF_users_updated_at DEFAULT GETDATE(),
    CONSTRAINT PK_users PRIMARY KEY (id),
    CONSTRAINT UQ_users_email UNIQUE (email)
);
PRINT 'Tabela users criada com sucesso.';
GO

-- =========================================================================
-- TABELA 2: SUBJECTS (Disciplinas Acadêmicas)
-- Relacionamento: users 1 ---- N subjects
-- =========================================================================
CREATE TABLE subjects (
    id VARCHAR(50) NOT NULL,
    user_id VARCHAR(50) NOT NULL,
    name NVARCHAR(100) NOT NULL,
    professor NVARCHAR(100) NULL,
    workload INT NOT NULL CONSTRAINT DF_subjects_workload DEFAULT 0,
    description NVARCHAR(500) NULL,
    start_date DATE NULL,
    end_date DATE NULL,
    created_at DATETIME NOT NULL CONSTRAINT DF_subjects_created_at DEFAULT GETDATE(),
    updated_at DATETIME NOT NULL CONSTRAINT DF_subjects_updated_at DEFAULT GETDATE(),
    CONSTRAINT PK_subjects PRIMARY KEY (id),
    CONSTRAINT FK_subjects_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);
PRINT 'Tabela subjects criada com sucesso.';
GO

-- Índice para acelerar busca de disciplinas pelo usuário
CREATE NONCLUSTERED INDEX IX_subjects_user_id ON subjects (user_id);
GO

-- =========================================================================
-- TABELA 3: ACADEMIC_TASKS (Tarefas e Atividades Acadêmicas)
-- Relacionamentos:
-- users 1 ---- N academic_tasks
-- subjects 1 ---- N academic_tasks
-- =========================================================================
CREATE TABLE academic_tasks (
    id VARCHAR(50) NOT NULL,
    user_id VARCHAR(50) NOT NULL,
    subject_id VARCHAR(50) NOT NULL,
    title NVARCHAR(150) NOT NULL,
    description NVARCHAR(1000) NULL,
    due_date DATE NOT NULL,
    status NVARCHAR(20) NOT NULL CONSTRAINT DF_tasks_status DEFAULT 'pending',
    created_at DATETIME NOT NULL CONSTRAINT DF_tasks_created_at DEFAULT GETDATE(),
    updated_at DATETIME NOT NULL CONSTRAINT DF_tasks_updated_at DEFAULT GETDATE(),
    CONSTRAINT PK_academic_tasks PRIMARY KEY (id),
    CONSTRAINT FK_tasks_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE NO ACTION,
    CONSTRAINT FK_tasks_subject FOREIGN KEY (subject_id) REFERENCES subjects(id) ON DELETE CASCADE,
    CONSTRAINT CK_tasks_status CHECK (status IN ('pending', 'in_progress', 'completed'))
);
PRINT 'Tabela academic_tasks criada com sucesso.';
GO

-- Índices para performance em filtros frequentes
CREATE NONCLUSTERED INDEX IX_tasks_user_id ON academic_tasks (user_id);
CREATE NONCLUSTERED INDEX IX_tasks_subject_id ON academic_tasks (subject_id);
CREATE NONCLUSTERED INDEX IX_tasks_status ON academic_tasks (status);
CREATE NONCLUSTERED INDEX IX_tasks_due_date ON academic_tasks (due_date);
GO

PRINT '=======================================================';
PRINT 'ESQUEMA DO EDUTRACK AI CRIADO COM SUCESSO NO SQL SERVER!';
PRINT '=======================================================';
