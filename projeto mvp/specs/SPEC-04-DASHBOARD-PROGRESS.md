# OpenSpec — SPEC-04: Dashboard, Cálculo de Progresso e Gráficos

## 1. Nome da Funcionalidade
Dashboard Principal, Cálculo de Progresso Acadêmico e Visualização Gráfica.

## 2. Objetivo
Apresentar uma visão panorâmica e intuitiva da vida acadêmica do estudante imediatamente após o login, exibindo resumo numérico, barras de progresso por disciplina, gráficos visuais e alertas de tarefas iminentes.

## 3. Problema Resolvido
Falta de clareza visual sobre a situação geral dos estudos, dificultando saber quais matérias demandam maior dedicação urgente.

## 4. Dados Necessários
- Dados do usuário: `name`;
- Dados agregados: total de disciplinas, total de tarefas, total pendentes, total concluídas;
- Lista de progresso por disciplina: `name`, `total_tasks`, `completed_tasks`, `progress`;
- Próximas tarefas: lista ordenada crescentemente por `due_date`.

## 5. Estrutura dos Dados
```json
{
  "student_name": "Lucas Silva",
  "summary": {
    "total_subjects": 3,
    "total_tasks": 10,
    "pending_tasks": 4,
    "in_progress_tasks": 2,
    "completed_tasks": 4
  },
  "subject_progress": [
    { "id": "sub-1", "name": "Banco de Dados", "total": 5, "completed": 4, "progress": 80.0 },
    { "id": "sub-2", "name": "Programação Web", "total": 3, "completed": 2, "progress": 66.7 },
    { "id": "sub-3", "name": "Matemática Discreta", "total": 2, "completed": 0, "progress": 0.0 }
  ],
  "upcoming_tasks": [
    { "id": "tsk-1", "title": "Prova A1", "subject_name": "Banco de Dados", "due_date": "2026-09-08", "days_left": 3 }
  ]
}
```

## 6. Regras de Negócio e Fórmula de Cálculo
1. **Fórmula de Progresso**:
   $$\text{Progresso} = \left( \frac{\text{tarefas\_concluídas}}{\text{total\_de\_tarefas}} \right) \times 100$$
2. **Prevenção de Divisão por Zero**: Se $\text{total\_de\_tarefas} = 0$, então $\text{Progresso} = 0\%$.
3. **Casos Extremos**:
   - 0 tarefas: $0\%$
   - 10 tarefas e 0 concluídas: $0\%$
   - 10 tarefas e 5 concluídas: $50\%$
   - 10 tarefas e 10 concluídas: $100\%$
4. **Gráficos**: O gráfico de barras e indicador circular deve utilizar **exclusivamente dados reais**, sem preenchimento fictício.

## 7. Entradas
- `GET /dashboard`: Endpoint que reúne todas as informações agregadas do usuário autenticado.

## 8. Saídas
- Objeto consolidado do Dashboard para renderização direta.

## 9. Validações
- O cálculo deve truncar ou arredondar para uma casa decimal (ex: `66.7%`);
- Nenhuma divisão por zero é permitida nem no backend, nem no frontend, nem no Python.

## 10. Casos de Erro
- Usuário recém-cadastrado (0 disciplinas e 0 tarefas): exibir telas amigáveis de "Empty State" com botões convidativos para criar a primeira disciplina.

## 11. Alterações no Frontend
- Página `/dashboard`: Cards de KPI, lista de barras de progresso, componente `Chart` (barras em CSS puro / SVG) e card de próximas tarefas.

## 12. Alterações no Backend
- Rota `GET /dashboard` com consultas SQL agregadas (`COUNT`, `SUM(CASE WHEN status = 'completed' THEN 1 ELSE 0 END)`).

## 13. Alterações no Python
- Funções `calculate_progress()` e `get_summary_stats()`.

## 14. Testes
- Teste de cálculo com 0, 5 e 10 tarefas;
- Teste com disciplina sem tarefas;
- Teste de renderização correta das barras de 0% a 100%.
