# OpenSpec — SPEC-05: Camada de Processamento de Dados e Insights em Python

## 1. Nome da Funcionalidade
Processador de Dados Acadêmicos e Motor de Insights em Python 3.14.

## 2. Objetivo
Processar dados brutos de disciplinas e tarefas acadêmicas exportados ou recebidos do backend, calcular métricas avançadas, classificar prioridades e gerar insights textuais acionáveis para o estudante.

## 3. Problema Resolvido
Estudantes têm dificuldade em analisar criticamente seu volume de trabalho e identificar onde focar seu tempo e esforço imediato para evitar reprovações ou sobrecarga.

## 4. Dados Necessários
Payload JSON com a estrutura do estudante, suas disciplinas e tarefas acadêmicas.

## 5. Estrutura dos Dados
```json
{
  "user": { "id": "usr-1", "name": "Lucas Silva", "email": "lucas@exemplo.com" },
  "subjects": [
    { "id": "sub-1", "name": "Banco de Dados", "workload": 60 }
  ],
  "tasks": [
    { "id": "tsk-1", "subject_id": "sub-1", "title": "Projeto SQL", "due_date": "2026-09-10", "status": "pending" }
  ]
}
```

## 6. Regras de Negócio e Algoritmos
1. **Cálculo de Progresso**:
   - `progress = (completed_tasks / total_tasks) * 100` if `total_tasks > 0` else `0.0`.
2. **Identificação de Disciplinas com Baixo Progresso**:
   - Disciplinas com progresso $< 50\%$ e com tarefas pendentes são sinalizadas como "Atenção Prioritária".
3. **Identificação de Tarefas Próximas do Prazo**:
   - Tarefas com status diferente de `completed` com prazo nos próximos 7 dias.
4. **Geração de Insights Baseados em Dados Reais**:
   - Mensagens contextuais com percentuais exatos e nomes reais das disciplinas, sem alucinação ou dados fictícios.

## 7. Entradas
- Execução direta via CLI: `python python/analyzer.py [caminho_arquivo.json]` ou via stdin.

## 8. Saídas
Relatório textual estruturado no console e retorno em JSON:
```json
{
  "summary": { "total_subjects": 1, "total_tasks": 1, "completed_tasks": 0, "pending_tasks": 1 },
  "low_progress_subjects": [{ "name": "Banco de Dados", "progress": 0.0, "pending_count": 1 }],
  "upcoming_deadlines": [{ "title": "Projeto SQL", "subject_name": "Banco de Dados", "due_date": "2026-09-10", "days_remaining": 5 }],
  "insights": [
    "Sua disciplina de Banco de Dados possui 0.0% de progresso com 1 tarefa pendente. Dê atenção especial a ela.",
    "Você possui 1 tarefa com prazo próximo nos próximos 7 dias. Priorize as atividades mais urgentes."
  ]
}
```

## 9. Validações
- Tratamento de datas nulas ou em formatos inválidos;
- Tratamento de listas vazias de disciplinas ou tarefas sem lançar exceções.

## 10. Casos de Erro
- Payload JSON mal formatado: exibe mensagem de erro clara e encerra com código de saída 1.

## 11. Alterações no Frontend
- Dashboard preparado para futuramente receber ou exibir o bloco de insights da análise.

## 12. Alterações no Backend
- Rota opcional `GET /api/analysis` que invoca ou consome o analisador Python.

## 13. Alterações no Python
- Arquivos `python/analyzer.py`, `python/insights.py`, `python/test_analyzer.py` e `python/sample_payload.json`.

## 14. Testes
- Suíte `unittest` em `python/test_analyzer.py` testando:
  1. Divisão por zero em disciplinas sem tarefas;
  2. Progresso de 0%, 50% e 100%;
  3. Filtro correto de tarefas próximas do prazo;
  4. Detecção de disciplinas com baixo progresso.
