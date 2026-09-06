-- =========================================================================
-- SISTEMA: EDUTRACK AI — ASSISTENTE EDUCACIONAL PERSONALIZADO
-- BANCO DE DADOS: MICROSOFT SQL SERVER 2016+ / 2022+ / 2025 EXPRESS
-- COMPATIBILIDADE: SQL SERVER MANAGEMENT STUDIO (SSMS) & ADO.NET
-- SCRIPT DML: DADOS INICIAIS DE DEMONSTRAÇÃO (SEED)
-- =========================================================================

USE EDUTRACK_DB;
GO

-- 1. Limpeza de dados prévios para reinserção limpa
DELETE FROM academic_tasks;
DELETE FROM subjects;
DELETE FROM users;
GO

-- =========================================================================
-- INSERÇÃO: USUÁRIO DE DEMONSTRAÇÃO
-- E-mail: estudante@edutrack.ai
-- Senha:  123456 (Hash SHA-256: 8d969eef6ecad3c29a3a629280e686cf0c3f5d5a86aff3ca12020c923adc6c92)
-- =========================================================================
INSERT INTO users (id, name, email, password_hash, created_at, updated_at)
VALUES (
    'usr-demo-01',
    N'Lucas Silva (Estudante)',
    N'estudante@edutrack.ai',
    N'8d969eef6ecad3c29a3a629280e686cf0c3f5d5a86aff3ca12020c923adc6c92',
    DATEADD(DAY, -30, GETDATE()),
    DATEADD(DAY, -30, GETDATE())
);
PRINT 'Usuário de demonstração inserido.';
GO

-- =========================================================================
-- INSERÇÃO: DISCIPLINAS DO ESTUDANTE
-- =========================================================================
INSERT INTO subjects (id, user_id, name, professor, workload, description, start_date, end_date, created_at, updated_at)
VALUES 
(
    'sub-01',
    'usr-demo-01',
    N'Banco de Dados',
    N'Prof. Carlos Alberto',
    60,
    N'Modelagem relacional, normalização e consultas T-SQL no SQL Server',
    CAST(DATEADD(MONTH, -1, GETDATE()) AS DATE),
    CAST(DATEADD(MONTH, 3, GETDATE()) AS DATE),
    DATEADD(DAY, -20, GETDATE()),
    DATEADD(DAY, -20, GETDATE())
),
(
    'sub-02',
    'usr-demo-01',
    N'Programação Web',
    N'Profa. Mariana Costa',
    80,
    N'Desenvolvimento Frontend com React, JavaScript moderno, CSS e consumo de APIs',
    CAST(DATEADD(MONTH, -1, GETDATE()) AS DATE),
    CAST(DATEADD(MONTH, 3, GETDATE()) AS DATE),
    DATEADD(DAY, -20, GETDATE()),
    DATEADD(DAY, -20, GETDATE())
),
(
    'sub-03',
    'usr-demo-01',
    N'Inteligência Artificial',
    N'Prof. Roberto Mendes',
    60,
    N'Algoritmos de busca, aprendizado de máquina e processamento em Python',
    CAST(DATEADD(MONTH, -1, GETDATE()) AS DATE),
    CAST(DATEADD(MONTH, 3, GETDATE()) AS DATE),
    DATEADD(DAY, -15, GETDATE()),
    DATEADD(DAY, -15, GETDATE())
),
(
    'sub-04',
    'usr-demo-01',
    N'Matemática Discreta',
    N'Profa. Fernanda Lima',
    40,
    N'Lógica proposicional, teoria dos conjuntos e grafos',
    CAST(DATEADD(MONTH, -1, GETDATE()) AS DATE),
    CAST(DATEADD(MONTH, 3, GETDATE()) AS DATE),
    DATEADD(DAY, -10, GETDATE()),
    DATEADD(DAY, -10, GETDATE())
);
PRINT 'Disciplinas inseridas.';
GO

-- =========================================================================
-- INSERÇÃO: TAREFAS ACADÊMICAS
-- Distribuição planejada de status para demonstrar o cálculo de progresso:
-- sub-01 (Banco de Dados):       5 tarefas, 4 concluídas = 80% progresso
-- sub-02 (Programação Web):      5 tarefas, 3 concluídas = 60% progresso
-- sub-03 (Inteligência Art.):    3 tarefas, 1 concluída  = 33.3% progresso
-- sub-04 (Matemática Discreta):  0 tarefas               = 0% progresso (sem erro de div/0)
-- =========================================================================

-- Tarefas de Banco de Dados (4 concluídas, 1 em andamento = 80%)
INSERT INTO academic_tasks (id, user_id, subject_id, title, description, due_date, status, created_at, updated_at)
VALUES
(
    'tsk-01',
    'usr-demo-01',
    'sub-01',
    N'Modelagem Conceitual (Diagrama ER)',
    N'Criar o diagrama Entidade-Relacionamento do sistema hospitalar.',
    CAST(DATEADD(DAY, -15, GETDATE()) AS DATE),
    N'completed',
    DATEADD(DAY, -20, GETDATE()),
    DATEADD(DAY, -15, GETDATE())
),
(
    'tsk-02',
    'usr-demo-01',
    'sub-01',
    N'Normalização até 3FN',
    N'Aplicar a primeira, segunda e terceira forma normal nas tabelas.',
    CAST(DATEADD(DAY, -10, GETDATE()) AS DATE),
    N'completed',
    DATEADD(DAY, -18, GETDATE()),
    DATEADD(DAY, -10, GETDATE())
),
(
    'tsk-03',
    'usr-demo-01',
    'sub-01',
    N'Criação de Scripts DDL no SQL Server',
    N'Implementar script com CREATE TABLE, constraints e chaves estrangeiras.',
    CAST(DATEADD(DAY, -5, GETDATE()) AS DATE),
    N'completed',
    DATEADD(DAY, -12, GETDATE()),
    DATEADD(DAY, -5, GETDATE())
),
(
    'tsk-04',
    'usr-demo-01',
    'sub-01',
    N'Consultas Avançadas com JOINs e GROUP BY',
    N'Elaborar 10 consultas com agregações e filtros.',
    CAST(DATEADD(DAY, -2, GETDATE()) AS DATE),
    N'completed',
    DATEADD(DAY, -8, GETDATE()),
    DATEADD(DAY, -2, GETDATE())
),
(
    'tsk-05',
    'usr-demo-01',
    'sub-01',
    N'Otimização de Índices e Stored Procedures',
    N'Criar procedures e índices clustered/non-clustered.',
    CAST(DATEADD(DAY, 4, GETDATE()) AS DATE),
    N'in_progress',
    DATEADD(DAY, -5, GETDATE()),
    GETDATE()
);

-- Tarefas de Programação Web (3 concluídas, 1 em andamento, 1 pendente = 60%)
INSERT INTO academic_tasks (id, user_id, subject_id, title, description, due_date, status, created_at, updated_at)
VALUES
(
    'tsk-06',
    'usr-demo-01',
    'sub-02',
    N'Protótipo de Telas e Wireframe',
    N'Desenhar layout responsivo para desktop e mobile.',
    CAST(DATEADD(DAY, -12, GETDATE()) AS DATE),
    N'completed',
    DATEADD(DAY, -18, GETDATE()),
    DATEADD(DAY, -12, GETDATE())
),
(
    'tsk-07',
    'usr-demo-01',
    'sub-02',
    N'Componentes Básicos em React (Buttons, Cards)',
    N'Criar biblioteca interna de componentes reutilizáveis.',
    CAST(DATEADD(DAY, -7, GETDATE()) AS DATE),
    N'completed',
    DATEADD(DAY, -14, GETDATE()),
    DATEADD(DAY, -7, GETDATE())
),
(
    'tsk-08',
    'usr-demo-01',
    'sub-02',
    N'Roteamento e Proteção de Páginas',
    N'Configurar React Router DOM e componente ProtectedRoute.',
    CAST(DATEADD(DAY, -1, GETDATE()) AS DATE),
    N'completed',
    DATEADD(DAY, -10, GETDATE()),
    DATEADD(DAY, -1, GETDATE())
),
(
    'tsk-09',
    'usr-demo-01',
    'sub-02',
    N'Integração com API REST do SQL Server',
    N'Conectar telas de disciplinas e tarefas com endpoints da API.',
    CAST(DATEADD(DAY, 2, GETDATE()) AS DATE),
    N'in_progress',
    DATEADD(DAY, -5, GETDATE()),
    GETDATE()
),
(
    'tsk-10',
    'usr-demo-01',
    'sub-02',
    N'Validação de Formulários e Tratamento de Erros',
    N'Tratar estados de loading, feedback de erro e campos obrigatórios.',
    CAST(DATEADD(DAY, 6, GETDATE()) AS DATE),
    N'pending',
    DATEADD(DAY, -3, GETDATE()),
    GETDATE()
);

-- Tarefas de Inteligência Artificial (1 concluída, 1 em andamento, 1 pendente = 33.3%)
INSERT INTO academic_tasks (id, user_id, subject_id, title, description, due_date, status, created_at, updated_at)
VALUES
(
    'tsk-11',
    'usr-demo-01',
    'sub-03',
    N'Implementação do Algoritmo A*',
    N'Criar busca heurística em Python para navegação em labirinto.',
    CAST(DATEADD(DAY, -4, GETDATE()) AS DATE),
    N'completed',
    DATEADD(DAY, -12, GETDATE()),
    DATEADD(DAY, -4, GETDATE())
),
(
    'tsk-12',
    'usr-demo-01',
    'sub-03',
    N'Classificador com Árvores de Decisão',
    N'Treinar modelo em Python para classificação de dados acadêmicos.',
    CAST(DATEADD(DAY, 3, GETDATE()) AS DATE),
    N'in_progress',
    DATEADD(DAY, -6, GETDATE()),
    GETDATE()
),
(
    'tsk-13',
    'usr-demo-01',
    'sub-03',
    N'Relatório Técnico de Redes Neurais',
    N'Documentar arquitetura perceptron multicamadas com métricas de acurácia.',
    CAST(DATEADD(DAY, 8, GETDATE()) AS DATE),
    N'pending',
    DATEADD(DAY, -2, GETDATE()),
    GETDATE()
);

PRINT 'Tarefas acadêmicas inseridas com sucesso.';
GO

PRINT '=======================================================';
PRINT 'DADOS DE DEMONSTRAÇÃO (SEED) CARREGADOS COM SUCESSO!';
PRINT 'Usuário: estudante@edutrack.ai | Senha: 123456';
PRINT '=======================================================';
