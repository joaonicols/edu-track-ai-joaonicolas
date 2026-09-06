# OpenSpec — SPEC-03: Módulo de Tarefas Acadêmicas (Academic Tasks)

## 1. Nome da Funcionalidade
Módulo de Gestão de Tarefas Acadêmicas (`academic_tasks`).

## 2. Objetivo
Permitir ao estudante criar, listar, filtrar, editar, alterar status e excluir tarefas acadêmicas vinculadas às suas disciplinas.

## 3. Problema Resolvido
Estudantes esquecem datas de entrega de trabalhos, listas de exercícios, seminários e provas, gerando atrasos e notas baixas.

## 4. Dados Necessários
- `title` (obrigatório, ex: "Lista de Exercícios 1 - Normalização")
- `subject_id` (obrigatório, chave estrangeira para `subjects`)
- `description` (opcional)
- `due_date` (obrigatório, data limite de entrega)
- `status` (obrigatório, valores: `pending`, `in_progress`, `completed`)

## 5. Estrutura dos Dados
```json
{
  "id": "tsk-501",
  "user_id": "usr-uuid-v4",
  "subject_id": "sub-101",
  "subject_name": "Banco de Dados",
  "title": "Trabalho Final de Modelagem",
  "description": "Elaborar modelo ER e script DDL",
  "due_date": "2026-09-12",
  "status": "in_progress",
  "created_at": "2026-09-02T14:00:00Z",
  "updated_at": "2026-09-05T18:00:00Z"
}
```

## 6. Regras de Negócio
1. Toda tarefa deve estar vinculada a uma disciplina existente pertencente ao usuário.
2. O status deve aceitar apenas: `pending` (Pendente), `in_progress` (Em andamento), `completed` (Concluída).
3. Ao alterar o status de uma tarefa para `completed`, o progresso da disciplina associada e as métricas do dashboard devem recalcular automaticamente.
4. O usuário não preenche manualmente o `user_id`.

## 7. Entradas
- `GET /academic_tasks?subject_id=&status=`: Lista tarefas com filtros combinados.
- `POST /academic_tasks`: `{ title, subject_id, description, due_date, status }`
- `PUT /academic_tasks/:id`: Atualização de campos ou status.
- `DELETE /academic_tasks/:id`: ID da tarefa para remoção.

## 8. Saídas
- Lista de tarefas ou objeto da tarefa modificada.

## 9. Validações
- Título obrigatório (mínimo 3 caracteres);
- `subject_id` válido e pertencente ao usuário;
- `due_date` em formato de data válido;
- `status` estritamente pertencente ao conjunto `['pending', 'in_progress', 'completed']`.

## 10. Casos de Erro
- Tentativa de vincular a uma disciplina inexistente ou de outro usuário (HTTP 400/403);
- Status inválido (HTTP 400 Bad Request);
- Tarefa não encontrada (HTTP 404).

## 11. Alterações no Frontend
- Página `/tasks`: Tabela e cards responsivos, filtros por disciplina e status, ação rápida para alternar status em 1 clique, modais de criação/edição/exclusão.

## 12. Alterações no Backend
- Rotas REST no SQL Server com validação de chaves estrangeiras.

## 13. Alterações no Python
- Agrupamento de tarefas por disciplina, contagem por status e identificação de tarefas com prazo próximo.

## 14. Testes
- Criar tarefa com status inicial `pending`;
- Alterar status para `in_progress` e depois `completed`;
- Filtrar tarefas por disciplina específica;
- Excluir tarefa e confirmar atualização de métricas.
