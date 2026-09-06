# OpenSpec — SPEC-02: Módulo de Disciplinas (Subjects)

## 1. Nome da Funcionalidade
Módulo de Gestão de Disciplinas Acadêmicas (`subjects`).

## 2. Objetivo
Permitir ao estudante cadastrar, listar, buscar, editar e excluir disciplinas acadêmicas em curso, com informações como professor, carga horária, datas de início/término e acompanhamento do progresso.

## 3. Problema Resolvido
Estudantes matriculados em múltiplas disciplinas perdem o controle do cronograma semestral, dos professores responsáveis e da carga horária de cada matéria.

## 4. Dados Necessários
- `name` (obrigatório, ex: "Banco de Dados")
- `professor` (opcional, ex: "Dr. Carlos Eduardo")
- `workload` (obrigatório, carga horária em horas, ex: 60)
- `description` (opcional)
- `start_date` (opcional, data início do período)
- `end_date` (opcional, data de encerramento)

## 5. Estrutura dos Dados
```json
{
  "id": "sub-101",
  "user_id": "usr-uuid-v4",
  "name": "Banco de Dados",
  "professor": "Dr. Carlos Eduardo",
  "workload": 60,
  "description": "Modelagem relacional e SQL Server",
  "start_date": "2026-08-01",
  "end_date": "2026-12-15",
  "total_tasks": 5,
  "completed_tasks": 3,
  "progress": 60.0,
  "created_at": "2026-09-01T10:00:00Z",
  "updated_at": "2026-09-05T15:30:00Z"
}
```

## 6. Regras de Negócio
1. Cada disciplina pertence estritamente ao usuário autenticado (`user_id`).
2. O usuário nunca digita ou altera manualmente seu `user_id`.
3. O backend valida a posse do registro antes de permitir edição ou exclusão.
4. Ao excluir uma disciplina, as tarefas vinculadas são excluídas em cascata pelo banco de dados SQL Server.
5. Disciplinas sem tarefas cadastradas apresentam progresso de 0%.

## 7. Entradas
- `GET /subjects`: Lista disciplinas do estudante com métricas agregadas.
- `POST /subjects`: `{ name, professor, workload, description, start_date, end_date }`
- `PUT /subjects/:id`: Campos atualizados.
- `DELETE /subjects/:id`: ID da disciplina na URL.

## 8. Saídas
- Lista de disciplinas ou objeto da disciplina criada/atualizada com status HTTP 200/201.

## 9. Validações
- Nome obrigatório (mínimo 2 caracteres);
- Carga horária deve ser um número inteiro positivo (ex: > 0);
- Data de término (se informada) deve ser posterior à data de início.

## 10. Casos de Erro
- Disciplina não encontrada (HTTP 404);
- Tentativa de atualizar/excluir disciplina de outro usuário (HTTP 403);
- Falha na validação de campos obrigatórios (HTTP 400).

## 11. Alterações no Frontend
- Página `/subjects`: visualização em cards com barra de progresso, botão "Nova Disciplina", modais de criação, edição e confirmação de exclusão.

## 12. Alterações no Backend
- Rotas `GET`, `POST`, `PUT`, `DELETE` em `/subjects`.
- Injeção de `user_id` da sessão autenticada.

## 13. Alterações no Python
- Processamento do cálculo de progresso por disciplina `(completed / total) * 100` e listagem de disciplinas com baixo desempenho.

## 14. Testes
- Criar disciplina com dados válidos;
- Tentar criar disciplina sem nome ou com carga horária negativa;
- Editar dados de uma disciplina existente;
- Excluir disciplina e verificar exclusão automática de suas tarefas.
