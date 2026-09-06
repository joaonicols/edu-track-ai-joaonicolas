"""
EduTrack AI — Motor de Geração de Insights Acadêmicos (Python 3.14)
Regras de Negócio: Seção 31 do Prompt
Gera recomendações acionáveis baseadas rigorosamente em dados reais.
"""

from datetime import date
from analyzer import (
    calculate_progress,
    get_subject_progress_list,
    get_low_progress_subjects,
    get_upcoming_deadlines
)


def generate_insights(user, subjects, tasks, ref_date=None):
    """
    Gera uma lista de mensagens de insights acadêmicos contextuais
    com base nas disciplinas e tarefas reais do estudante.
    """
    insights = []
    student_name = user.get("name", "Estudante").split()[0]

    # Caso 1: Estudante sem disciplinas cadastradas
    if not subjects:
        return [
            f"Olá, {student_name}! Você ainda não possui disciplinas cadastradas. Comece cadastrando suas matérias do semestre."
        ]

    # Caso 2: Estudante sem tarefas cadastradas
    if not tasks:
        return [
            f"Olá, {student_name}! Suas disciplinas estão cadastradas, mas você ainda não adicionou tarefas. Adicione prazos de trabalhos e provas para acompanhar seu progresso."
        ]

    sub_progress = get_subject_progress_list(subjects, tasks)
    low_progress = get_low_progress_subjects(subjects, tasks, threshold=50.0)
    upcoming = get_upcoming_deadlines(tasks, subjects, days_ahead=7, ref_date=ref_date)

    # 1. Alerta de Tarefas Iminentes (Próximos 7 dias)
    if upcoming:
        count = len(upcoming)
        first_due = upcoming[0]
        if count == 1:
            insights.append(
                f"Você possui 1 tarefa próxima do prazo: '{first_due['title']}' ({first_due['subject_name']}), que vence em {first_due['days_remaining']} dia(s). Priorize sua entrega."
            )
        else:
            insights.append(
                f"Atenção: Você possui {count} tarefas com entrega nos próximos 7 dias. A mais urgente é '{first_due['title']}' ({first_due['subject_name']}), com vencimento em {first_due['days_remaining']} dia(s)."
            )

    # 2. Alerta de Disciplinas com Baixo Progresso (< 50%)
    for lp in low_progress:
        insights.append(
            f"Sua disciplina de {lp['name']} possui apenas {lp['progress']}% de progresso e {lp['pending_tasks']} tarefa(s) pendente(s). Recomendamos reservar um tempo na semana para avançar nessa matéria."
        )

    # 3. Reconhecimento de Disciplinas com Alto Desempenho (>= 80%)
    high_progress = [sp for sp in sub_progress if sp["progress"] >= 80.0 and sp["total_tasks"] > 0]
    for hp in high_progress:
        if hp["progress"] == 100.0:
            insights.append(
                f"Excelente! Você concluiu 100% das tarefas cadastradas para a disciplina de {hp['name']}."
            )
        else:
            insights.append(
                f"Muito bom! Sua disciplina de {hp['name']} está com {hp['progress']}% de progresso concluído."
            )

    # 4. Disciplinas sem tarefas associadas
    empty_subjects = [sp for sp in sub_progress if sp["total_tasks"] == 0]
    if empty_subjects:
        names = ", ".join(s["name"] for s in empty_subjects)
        insights.append(
            f"Atenção: A(s) disciplina(s) [{names}] não possui(em) tarefas cadastradas. O progresso está em 0%."
        )

    # Fallback genérico se nenhuma condição específica disparar
    if not insights:
        insights.append(
            f"Tudo sob controle, {student_name}! Continue mantendo o ritmo de estudos e atualizando o status de suas tarefas."
        )

    return insights
