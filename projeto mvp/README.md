# EduTrack AI — Assistente Educacional Personalizado

O **EduTrack AI** é um sistema web acadêmico completo e responsivo projetado para ajudar estudantes de cursos técnicos e superiores a organizar suas disciplinas, tarefas e prazos, acompanhar seu progresso acadêmico em tempo real por meio de um Dashboard com gráficos e gerar análises inteligentes com Python.

O projeto foi concebido seguindo a metodologia **OpenSpec (Spec-Driven Development)** e projetado para apresentações e defesas acadêmicas com separação estrita de camadas.

---

## 🛠️ Tecnologias Utilizadas

* **Frontend**: React 18, JavaScript (ES6+), HTML/JSX, CSS Puro (sem frameworks externos pesados, garantindo simplicidade e clareza);
* **Banco de Dados**: Microsoft SQL Server 2025 Express (`localhost\SQLEXPRESS`), gerenciado via **SQL Server Management Studio (SSMS)**;
* **Backend REST API**: Servidor REST nativo em PowerShell com conexão direta via ADO.NET (`System.Data.SqlClient`) e suporte a fallback de alta fidelidade;
* **Camada Analítica & IA**: Python 3.14 (módulos `analyzer.py` e `insights.py`) para cálculo de progresso, priorização de entregas e recomendações inteligentes;
* **Metodologia**: OpenSpec (especificações em `specs/` antes do desenvolvimento de cada módulo).

---

## 📁 Estrutura de Pastas

```text
projeto mvp/
├── database/                       # Scripts SQL para SQL Server Management Studio (SSMS)
│   ├── schema.sql                  # DDL: Criação do banco EDUTRACK_DB e tabelas com FK e índices
│   └── seed.sql                    # DML: Dados de demonstração acadêmicos iniciais
│
├── specs/                          # Especificações OpenSpec (Spec-Driven Development)
│   ├── SPEC-00-ARCHITECTURE.md     # Arquitetura geral e convenções de nomenclatura
│   ├── SPEC-01-AUTH.md             # Autenticação, cadastro, login e recuperação
│   ├── SPEC-02-SUBJECTS.md         # Módulo e CRUD de disciplinas acadêmicas
│   ├── SPEC-03-TASKS.md            # Módulo e CRUD de tarefas acadêmicas
│   ├── SPEC-04-DASHBOARD-PROGRESS.md # Dashboard, fórmulas de progresso e gráficos
│   └── SPEC-05-PYTHON-ANALYTICS.md # Análise de dados e insights em Python
│
├── python/                         # Camada de Processamento Analítico e Insights
│   ├── analyzer.py                 # Módulo principal de cálculo de progresso e priorização
│   ├── insights.py                 # Motor de regras gerador de recomendações acadêmicas
│   ├── test_analyzer.py            # Suíte de testes unitários automatizados (Item 46)
│   └── sample_payload.json         # Payload acadêmico demonstrativo
│
├── edutrack-ai/                    # Projeto Frontend React Modular (Vite)
│   ├── src/
│   │   ├── components/             # Button, Input, Modal, Card, ProgressBar, Chart, etc.
│   │   ├── pages/                  # Login, Register, ForgotPassword, Dashboard, Subjects, Tasks, Profile
│   │   ├── context/AuthContext.jsx # Gerenciamento de sessão e proteção de rotas
│   │   ├── services/api.js         # Centralização de chamadas HTTP para o SQL Server
│   │   ├── utils/calculations.js   # Regras de cálculo (progresso e urgência)
│   │   └── styles/global.css       # Design System em CSS Puro com variáveis e responsividade
│   ├── package.json
│   └── vite.config.js
│
├── css/
│   └── global.css                  # Estilos globais para execução direta no navegador
│
├── index.html                      # Aplicação React 18 completa e executável no navegador
├── server.ps1                      # Servidor REST API conectado ao SQL Server na porta 3000
├── setup_db.ps1                    # Script automatizado de criação do banco no SQL Server
└── iniciar_edutrack.bat            # Inicializador em 1 clique (banco + API + frontend)
```

---

## 🚀 Como Executar o Sistema

### Opção 1: Inicialização em 1 Clique (Recomendada)
Dê um duplo clique no arquivo [`iniciar_edutrack.bat`](file:///c:/Users/User/Documents/projeto%20mvp/iniciar_edutrack.bat). O script irá:
1. Conectar ao **Microsoft SQL Server** (`localhost\SQLEXPRESS`), criando automaticamente a base `EDUTRACK_DB` e executando `schema.sql` e `seed.sql`;
2. Iniciar a API REST nativa em `http://localhost:3000/`;
3. Abrir o **EduTrack AI** automaticamente no seu navegador padrão.

### Opção 2: Execução Direta no Navegador
Basta abrir o arquivo [`index.html`](file:///c:/Users/User/Documents/projeto%20mvp/index.html) em qualquer navegador web (Google Chrome, Microsoft Edge, Firefox). O sistema detecta a presença da API do SQL Server e, se o servidor estiver temporariamente desligado, opera de forma transparente com armazenamento local seguro.

### Opção 3: Execução via Vite (Desenvolvimento React)
Se o Node.js estiver instalado na sua máquina:
```bash
cd edutrack-ai
npm install
npm run dev
```

---

## 👤 Credenciais de Demonstração

Para facilitar testes e apresentações acadêmicas, o sistema inclui um usuário pré-cadastrado no banco de dados:
* **E-mail**: `estudante@edutrack.ai`
* **Senha**: `123456`

*(A tela de login possui um botão rápido **"Preencher"** para carregar os dados em 1 clique).*

---

## 🗄️ Banco de Dados (SQL Server / SSMS)

O esquema relacional segue rigorosamente a estrutura especificada:

```text
              USERS
                │
                │ 1:N
                ▼
             SUBJECTS
                │
                │ 1:N
                ▼
         ACADEMIC_TASKS
```

### Script para o SQL Server Management Studio (SSMS):
1. Abra o **SQL Server Management Studio (SSMS)**;
2. Conecte à instância `localhost\SQLEXPRESS`;
3. Abra o arquivo [`database/schema.sql`](file:///c:/Users/User/Documents/projeto%20mvp/database/schema.sql) e clique em **Execute**;
4. Abra o arquivo [`database/seed.sql`](file:///c:/Users/User/Documents/projeto%20mvp/database/seed.sql) e clique em **Execute**.

### Entidades Criadas:
* **`users`**: `id`, `name`, `email`, `password_hash`, `created_at`, `updated_at`
* **`subjects`**: `id`, `user_id` (FK), `name`, `professor`, `workload`, `description`, `start_date`, `end_date`, `created_at`, `updated_at`
* **`academic_tasks`**: `id`, `user_id` (FK), `subject_id` (FK com `ON DELETE CASCADE`), `title`, `description`, `due_date`, `status` (`pending`, `in_progress`, `completed`), `created_at`, `updated_at`

---

## 🐍 Camada de Análise em Python 3.14

O módulo Python executa análises sobre os dados acadêmicos e gera insights:

### Executando o Relatório Analítico:
```powershell
python python/analyzer.py python/sample_payload.json
```

### Executando os Testes Automatizados (Item 46):
```powershell
python -m unittest python/test_analyzer.py
```

Os testes automatizados validam todas as regras de negócio:
* ✅ 0 tarefas cadastradas $\rightarrow$ 0% de progresso (com proteção contra divisão por zero);
* ✅ 10 tarefas e 5 concluídas $\rightarrow$ 50% de progresso;
* ✅ 10 tarefas e 10 concluídas $\rightarrow$ 100% de progresso;
* ✅ 10 tarefas e 0 concluídas $\rightarrow$ 0% de progresso;
* ✅ Disciplina sem tarefas $\rightarrow$ 0% de progresso sem erro;
* ✅ Identificação de disciplinas com baixo progresso ($< 50\%$);
* ✅ Filtro de tarefas com prazo próximo nos próximos 7 dias.

---

## 📋 Regras de Negócio Implementadas

1. **Regra 1**: Todo usuário visualiza exclusivamente seus próprios dados (`user_id`).
2. **Regra 2**: Toda disciplina pertence a um usuário.
3. **Regra 3**: Toda tarefa pertence a um usuário.
4. **Regra 4**: Toda tarefa deve estar vinculada a uma disciplina existente do usuário.
5. **Regra 5**: O progresso da disciplina é calculado pelas tarefas concluídas:
   $$\text{Progresso} = \left( \frac{\text{tarefas\_concluídas}}{\text{total\_de\_tarefas}} \right) \times 100$$
6. **Regra 6**: Disciplina sem tarefas possui progresso de 0% (sem divisão por zero).
7. **Regra 7**: O usuário nunca informa manualmente seu `user_id`; este é extraído do token de autenticação no backend.
8. **Regra 8**: O backend valida a posse dos registros antes de qualquer alteração ou exclusão.
9. **Regra 9**: O status da tarefa restringe-se a `pending`, `in_progress` e `completed`.
10. **Regra 10**: O sistema nunca inventa dados acadêmicos falsos nos gráficos e dashboards.

---

## 🎯 Critério de Conclusão Atingido (Item 54)

O fluxo completo do sistema foi implementado e verificado:
1. Criar conta acadêmica em `/register`;
2. Fazer login em `/login`;
3. Entrar no `/dashboard` com saudação personalizada;
4. Criar disciplina em `/subjects`;
5. Visualizar card da disciplina com dados e carga horária;
6. Criar tarefas em `/tasks` vinculadas à disciplina;
7. Alterar status para "Em andamento" e "Concluída";
8. Recalcular progresso e atualizar Dashboard e Gráficos;
9. Editar disciplina e editar tarefa;
10. Excluir tarefa e excluir disciplina com confirmação modal;
11. Efetuar logout e validar bloqueio de rotas protegidas.
