"""
EduTrack AI — Suíte de Testes Automatizados Unitários (Python 3.14)
Validação das Regras de Negócio e Cálculos de Progresso (Item 46 do Prompt)
"""

import unittest
from datetime import date, timedelta
from analyzer import (
    calculate_progress,
    get_summary_stats,
    get_subject_progress_list,
    get_low_progress_subjects,
    get_upcoming_deadlines
)
from insights import generate_insights


class TestEduTrackAnalytics(unittest.TestCase):

    def test_progress_zero_tasks(self):
        """0 tarefas -> 0% e prevenção contra divisão por zero."""
        self.assertEqual(calculate_progress([]), 0.0)

    def test_progress_five_of_ten_completed(self):
        """10 tarefas, 5 concluídas -> 50.0%."""
        tasks = [{"status": "completed"}] * 5 + [{"status": "pending"}] * 5
        self.assertEqual(calculate_progress(tasks), 50.0)

    def test_progress_all_ten_completed(self):
        """10 tarefas, 10 concluídas -> 100.0%."""
        tasks = [{"status": "completed"}] * 10
        self.assertEqual(calculate_progress(tasks), 100.0)

    def test_progress_zero_of_ten_completed(self):
        """10 tarefas, 0 concluídas -> 0.0%."""
        tasks = [{"status": "pending"}] * 10
        self.assertEqual(calculate_progress(tasks), 0.0)

    def test_summary_stats_calculation(self):
        """Verifica a consolidação correta de totais e status."""
        subjects = [{"id": "s1"}, {"id": "s2"}]
        tasks = [
            {"status": "completed"},
            {"status": "in_progress"},
            {"status": "pending"},
            {"status": "pending"}
        ]
        stats = get_summary_stats(subjects, tasks)
        self.assertEqual(stats["total_subjects"], 2)
        self.assertEqual(stats["total_tasks"], 4)
        self.assertEqual(stats["completed_tasks"], 1)
        self.assertEqual(stats["in_progress_tasks"], 1)
        self.assertEqual(stats["pending_tasks"], 2)
        self.assertEqual(stats["overall_progress"], 25.0)

    def test_subject_progress_empty_subject(self):
        """Disciplina sem tarefas associadas deve ter progresso 0% sem erro."""
        subjects = [{"id": "s1", "name": "Matemática Discreta", "workload": 40}]
        tasks = []
        sp_list = get_subject_progress_list(subjects, tasks)
        self.assertEqual(len(sp_list), 1)
        self.assertEqual(sp_list[0]["progress"], 0.0)
        self.assertEqual(sp_list[0]["total_tasks"], 0)
        self.assertEqual(sp_list[0]["completed_tasks"], 0)

    def test_low_progress_identification(self):
        """Identifica corretamente disciplinas com progresso < 50% que possuem pendências."""
        subjects = [
            {"id": "s1", "name": "IA"},
            {"id": "s2", "name": "BD"}
        ]
        tasks = [
            {"subject_id": "s1", "status": "completed"},
            {"subject_id": "s1", "status": "pending"},
            {"subject_id": "s1", "status": "pending"}, # 1/3 = 33.3% -> low progress!
            {"subject_id": "s2", "status": "completed"},
            {"subject_id": "s2", "status": "completed"}, # 2/2 = 100%
        ]
        low = get_low_progress_subjects(subjects, tasks, threshold=50.0)
        self.assertEqual(len(low), 1)
        self.assertEqual(low[0]["id"], "s1")
        self.assertEqual(low[0]["pending_tasks"], 2)

    def test_upcoming_deadlines_filter(self):
        """Filtra tarefas que vencem dentro da janela de dias especificada."""
        ref_today = date(2026, 9, 5)
        tasks = [
            {"id": "t1", "title": "Urgente", "due_date": "2026-09-08", "status": "pending"}, # +3 dias
            {"id": "t2", "title": "Longe", "due_date": "2026-09-30", "status": "pending"},   # +25 dias
            {"id": "t3", "title": "Passado Concluído", "due_date": "2026-09-02", "status": "completed"}
        ]
        upcoming = get_upcoming_deadlines(tasks, days_ahead=7, ref_date=ref_today)
        self.assertEqual(len(upcoming), 1)
        self.assertEqual(upcoming[0]["id"], "t1")
        self.assertEqual(upcoming[0]["days_remaining"], 3)

    def test_insights_generation(self):
        """Gera insights corretos e personalizados baseados nos dados."""
        user = {"name": "Lucas Silva"}
        subjects = [{"id": "s1", "name": "Banco de Dados"}]
        ref_today = date(2026, 9, 5)
        tasks = [
            {"subject_id": "s1", "title": "Prova 1", "due_date": "2026-09-07", "status": "pending"}
        ]
        insights = generate_insights(user, subjects, tasks, ref_date=ref_today)
        self.assertTrue(any("Banco de Dados" in i for i in insights))
        self.assertTrue(any("Prova 1" in i for i in insights))


if __name__ == "__main__":
    unittest.main()
