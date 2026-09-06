"""
EduTrack AI — Módulo de Processamento e Análise de Dados Acadêmicos (Python 3.14)
Metodologia: OpenSpec SPEC-05
"""

import sys
import json
from datetime import datetime, date


def calculate_progress(tasks):
    """
    Calcula o percentual de conclusão de uma lista de tarefas.
    Fórmula: (tarefas_concluidas / total_de_tarefas) * 100
    Regra 5 e 6: Prevenção rigorosa de divisão por zero (0 tarefas -> 0.0%).
    """
    if not tasks:
        return 0.0
    total = len(tasks)
    if total == 0:
        return 0.0
    completed = sum(1 for t in tasks if t.get("status") == "completed")
    return round((completed / total) * 100, 1)


def get_summary_stats(subjects, tasks):
    """
    Gera as estatísticas consolidadas da vida acadêmica do estudante.
    """
    total_subjects = len(subjects)
    total_tasks = len(tasks)
    pending_tasks = sum(1 for t in tasks if t.get("status") == "pending")
    in_progress_tasks = sum(1 for t in tasks if t.get("status") == "in_progress")
    completed_tasks = sum(1 for t in tasks if t.get("status") == "completed")
    overall_progress = calculate_progress(tasks)

    return {
        "total_subjects": total_subjects,
        "total_tasks": total_tasks,
        "pending_tasks": pending_tasks,
        "in_progress_tasks": in_progress_tasks,
        "completed_tasks": completed_tasks,
        "overall_progress": overall_progress
    }


def parse_date(date_str):
    """Auxiliar para converter string 'YYYY-MM-DD' para objeto date."""
    if not date_str:
        return None
    try:
        return datetime.strptime(str(date_str)[:10], "%Y-%m-%d").date()
    except Exception:
        return None


def get_subject_progress_list(subjects, tasks):
    """
    Calcula o progresso individual de cada disciplina.
    """
    result = []
    # Agrupar tarefas por subject_id
    tasks_by_subject = {}
    for t in tasks:
        sub_id = t.get("subject_id")
        tasks_by_subject.setdefault(sub_id, []).append(t)

    for s in subjects:
        sub_id = s.get("id")
        sub_tasks = tasks_by_subject.get(sub_id, [])
        total = len(sub_tasks)
        completed = sum(1 for t in sub_tasks if t.get("status") == "completed")
        progress = calculate_progress(sub_tasks)

        result.append({
            "id": sub_id,
            "name": s.get("name", "Sem Nome"),
            "professor": s.get("professor", ""),
            "workload": s.get("workload", 0),
            "total_tasks": total,
            "completed_tasks": completed,
            "progress": progress
        })

    return result


def get_low_progress_subjects(subjects, tasks, threshold=50.0):
    """
    Identifica disciplinas com progresso abaixo do limiar (default: 50%)
    que possuam tarefas pendentes ou em andamento.
    """
    sub_progress = get_subject_progress_list(subjects, tasks)
    low_progress = []
    for sp in sub_progress:
        pending_or_in_prog = sp["total_tasks"] - sp["completed_tasks"]
        if sp["progress"] < threshold and pending_or_in_prog > 0:
            low_progress.append({
                "id": sp["id"],
                "name": sp["name"],
                "progress": sp["progress"],
                "pending_tasks": pending_or_in_prog
            })
    return low_progress


def get_upcoming_deadlines(tasks, subjects=None, days_ahead=7, ref_date=None):
    """
    Identifica tarefas pendentes ou em andamento com vencimento nos próximos N dias.
    """
    if ref_date is None:
        ref_date = date.today()
    elif isinstance(ref_date, str):
        ref_date = parse_date(ref_date)

    subject_map = {s["id"]: s.get("name", "") for s in (subjects or [])}

    upcoming = []
    for t in tasks:
        if t.get("status") == "completed":
            continue

        due = parse_date(t.get("due_date"))
        if not due:
            continue

        days_remaining = (due - ref_date).days
        if 0 <= days_remaining <= days_ahead:
            upcoming.append({
                "id": t.get("id"),
                "title": t.get("title"),
                "subject_id": t.get("subject_id"),
                "subject_name": subject_map.get(t.get("subject_id"), t.get("subject_name", "")),
                "due_date": str(due),
                "status": t.get("status"),
                "days_remaining": days_remaining
            })

    upcoming.sort(key=lambda x: x["days_remaining"])
    return upcoming


def analyze_academic_data(payload, ref_date=None):
    """
    Função principal que analisa o payload acadêmico completo e produz o relatório.
    """
    user = payload.get("user", {})
    subjects = payload.get("subjects", [])
    tasks = payload.get("tasks", [])

    summary = get_summary_stats(subjects, tasks)
    subject_progress = get_subject_progress_list(subjects, tasks)
    low_progress = get_low_progress_subjects(subjects, tasks)
    upcoming_deadlines = get_upcoming_deadlines(tasks, subjects, ref_date=ref_date)

    from insights import generate_insights
    insights = generate_insights(user, subjects, tasks, ref_date=ref_date)

    return {
        "student": {
            "name": user.get("name", "Estudante"),
            "email": user.get("email", "")
        },
        "summary": summary,
        "subject_progress": subject_progress,
        "low_progress_subjects": low_progress,
        "upcoming_deadlines": upcoming_deadlines,
        "insights": insights
    }


def main():
    """Execução via linha de comando."""
    if hasattr(sys.stdout, "reconfigure"):
        try:
            sys.stdout.reconfigure(encoding="utf-8", errors="replace")
        except Exception:
            pass

    data = None
    if len(sys.argv) > 1:
        filepath = sys.argv[1]
        with open(filepath, "r", encoding="utf-8") as f:
            data = json.load(f)
    else:
        # Tenta ler do sample_payload.json se existir, senão stdin
        try:
            with open("sample_payload.json", "r", encoding="utf-8") as f:
                data = json.load(f)
        except Exception:
            try:
                with open("python/sample_payload.json", "r", encoding="utf-8") as f:
                    data = json.load(f)
            except Exception:
                if not sys.stdin.isatty():
                    data = json.load(sys.stdin)

    if not data:
        print("Uso: python python/analyzer.py [arquivo_dados.json]")
        sys.exit(1)

    analysis = analyze_academic_data(data)
    print("=" * 60)
    print(f"  EDUTRACK AI - RELATÓRIO ANALÍTICO ACADÊMICO")
    print(f"  Estudante: {analysis['student']['name']}")
    print("=" * 60)
    print("\n[RESUMO GERAL]")
    s = analysis["summary"]
    print(f"  * Total de Disciplinas: {s['total_subjects']}")
    print(f"  * Total de Tarefas:     {s['total_tasks']}")
    print(f"  * Tarefas Concluídas:   {s['completed_tasks']} ({s['overall_progress']}%)")
    print(f"  * Em Andamento:         {s['in_progress_tasks']}")
    print(f"  * Pendentes:            {s['pending_tasks']}")

    print("\n[PROGRESSO POR DISCIPLINA]")
    for sp in analysis["subject_progress"]:
        bar_len = int(sp["progress"] // 10)
        bar = "[" + "#" * bar_len + "-" * (10 - bar_len) + "]"
        print(f"  {sp['name']:<25} {bar} {sp['progress']:>5.1f}% ({sp['completed_tasks']}/{sp['total_tasks']} tarefas)")

    if analysis["upcoming_deadlines"]:
        print("\n[PRÓXIMAS ENTREGAS (7 DIAS)]")
        for up in analysis["upcoming_deadlines"]:
            print(f"  • [{up['days_remaining']} dias] {up['title']} ({up['subject_name']}) - Prazo: {up['due_date']}")

    print("\n[INSIGHTS INTELIGENTES (EDUTRACK AI)]")
    for i, insight in enumerate(analysis["insights"], 1):
        print(f"  {i}. {insight}")
    print("=" * 60)


if __name__ == "__main__":
    main()
