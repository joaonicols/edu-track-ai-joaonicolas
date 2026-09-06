/**
 * EduTrack AI — Funções de Cálculo e Utilitários Acadêmicos
 * Regras de Negócio: Seções 21, 27 e 46 do Prompt
 */

/**
 * Calcula a porcentagem de conclusão de uma disciplina ou conjunto de tarefas.
 * Fórmula: progresso = (tarefas_concluidas / total_de_tarefas) * 100
 * Regra 5 e 6: Prevenção rigorosa contra divisão por zero (0 tarefas -> 0.0%).
 */
export function calculateProgress(completedTasks, totalTasks) {
  const completed = Number(completedTasks) || 0;
  const total = Number(totalTasks) || 0;

  if (total <= 0) {
    return 0.0;
  }

  const progress = (completed / total) * 100;
  return Number(progress.toFixed(1));
}

/**
 * Retorna o número de dias restantes até a data limite.
 * Valores negativos indicam tarefa em atraso.
 */
export function getDaysRemaining(dueDateStr) {
  if (!dueDateStr) return 0;
  const now = new Date();
  now.setHours(0, 0, 0, 0);

  const due = new Date(dueDateStr + 'T00:00:00');
  const diffTime = due.getTime() - now.getTime();
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
}

/**
 * Formata data ISO (YYYY-MM-DD) para padrão brasileiro DD/MM/YYYY.
 */
export function formatDate(dateStr) {
  if (!dateStr) return '-';
  const parts = String(dateStr).substring(0, 10).split('-');
  if (parts.length === 3) {
    return `${parts[2]}/${parts[1]}/${parts[0]}`;
  }
  return dateStr;
}

/**
 * Mapeia o status do backend em inglês para a label em português na interface.
 */
export function getStatusLabel(status) {
  switch (status) {
    case 'completed':
      return 'Concluída';
    case 'in_progress':
      return 'Em andamento';
    case 'pending':
    default:
      return 'Pendente';
  }
}

/**
 * Retorna a classe CSS correspondente para o badge de status.
 */
export function getStatusBadgeClass(status) {
  switch (status) {
    case 'completed':
      return 'status-badge completed';
    case 'in_progress':
      return 'status-badge in_progress';
    case 'pending':
    default:
      return 'status-badge pending';
  }
}

/**
 * Retorna a classe semântica de cor da barra de progresso com base na porcentagem.
 */
export function getProgressColorClass(progress) {
  const p = Number(progress) || 0;
  if (p >= 80) return 'high';     // Verde
  if (p >= 50) return 'medium';   // Azul
  if (p > 0) return 'low';        // Âmbar
  return 'critical';              // Cinza / Vermelho
}
