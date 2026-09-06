import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../services/api';
import { Card } from '../../components/Card/Card';
import { ProgressBar } from '../../components/ProgressBar/ProgressBar';
import { Chart } from '../../components/Chart/Chart';
import { Loading } from '../../components/Loading/Loading';
import { EmptyState } from '../../components/EmptyState/EmptyState';
import { Button } from '../../components/Button/Button';
import { formatDate, getStatusBadgeClass, getStatusLabel, getDaysRemaining } from '../../utils/calculations';

export function Dashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      setError('');
      const res = await api.dashboard.getData();
      if (res.success && res.data) {
        setData(res.data);
      } else {
        throw new Error(res.error || 'Erro ao carregar métricas');
      }
    } catch (err) {
      setError(err.message || 'Não foi possível carregar o painel.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboardData();
  }, []);

  if (loading) {
    return <Loading message="Calculando métricas e progresso acadêmico..." />;
  }

  if (error) {
    return (
      <div className="card" style={{ textAlign: 'center', padding: '40px' }}>
        <p style={{ color: 'var(--danger)', marginBottom: '16px' }}>⚠️ {error}</p>
        <Button variant="primary" onClick={loadDashboardData}>Tentar Novamente</Button>
      </div>
    );
  }

  const { student_name, summary, subject_progress = [], upcoming_tasks = [] } = data || {};
  const firstName = (student_name || user?.name || 'Estudante').split(' ')[0];

  // Insights gerados a partir dos dados reais
  const lowProgressSubjects = subject_progress.filter(s => s.progress < 50 && s.total_tasks > 0);
  const completedSubjects = subject_progress.filter(s => s.progress === 100 && s.total_tasks > 0);

  return (
    <div>
      {/* Cabeçalho da Página com Saudação */}
      <div className="page-header-row">
        <div className="page-heading">
          <h2>Olá, {firstName}! 👋</h2>
          <p>Aqui está o panorama atualizado do seu progresso e prazos acadêmicos.</p>
        </div>
        <div>
          <Button variant="primary" onClick={() => navigate('/tasks')}>
            + Nova Tarefa
          </Button>
        </div>
      </div>

      {/* Cards de Resumo (KPIs - Seção 26) */}
      <div className="kpi-grid">
        <div className="kpi-card">
          <div className="kpi-icon blue">📚</div>
          <div className="kpi-info">
            <h3>{summary?.total_subjects || 0}</h3>
            <p>Disciplinas Cadastradas</p>
          </div>
        </div>

        <div className="kpi-card">
          <div className="kpi-icon purple">📝</div>
          <div className="kpi-info">
            <h3>{summary?.total_tasks || 0}</h3>
            <p>Total de Tarefas</p>
          </div>
        </div>

        <div className="kpi-card">
          <div className="kpi-icon amber">⏳</div>
          <div className="kpi-info">
            <h3>{summary?.pending_tasks || 0}</h3>
            <p>Tarefas Pendentes</p>
          </div>
        </div>

        <div className="kpi-card">
          <div className="kpi-icon green">✅</div>
          <div className="kpi-info">
            <h3>{summary?.completed_tasks || 0}</h3>
            <p>Tarefas Concluídas</p>
          </div>
        </div>
      </div>

      {/* Bloco de Insights Acadêmicos (Seção 31) */}
      <Card title="💡 Insights e Recomendações Acadêmicas (EduTrack AI)" style={{ marginBottom: '28px', backgroundColor: '#f8fafc', borderLeft: '4px solid var(--primary)' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          {upcoming_tasks.length > 0 && (
            <p style={{ fontSize: '14px', color: 'var(--text-main)' }}>
              ⏰ <strong>Atenção ao calendário:</strong> Você possui <strong>{upcoming_tasks.length}</strong> tarefa(s) pendente(s) próxima(s) do prazo. Priorize as atividades com vencimento mais urgente.
            </p>
          )}

          {lowProgressSubjects.length > 0 && (
            <p style={{ fontSize: '14px', color: 'var(--text-main)' }}>
              🎯 <strong>Foco recomendado:</strong> A(s) disciplina(s) <strong>{lowProgressSubjects.map(s => s.name).join(', ')}</strong> apresenta(m) progresso abaixo de 50%. Dedique um tempo extra nesta semana para essa matéria.
            </p>
          )}

          {completedSubjects.length > 0 && (
            <p style={{ fontSize: '14px', color: 'var(--success)' }}>
              🎉 <strong>Parabéns!</strong> Você concluiu todas as tarefas cadastradas na disciplina de <strong>{completedSubjects.map(s => s.name).join(', ')}</strong>!
            </p>
          )}

          {subject_progress.length === 0 && (
            <p style={{ fontSize: '14px', color: 'var(--text-muted)' }}>
              Comece cadastrando suas disciplinas e tarefas para gerar análises e insights personalizados com inteligência.
            </p>
          )}
        </div>
      </Card>

      {/* Grid Principal: Progresso das Disciplinas e Gráficos */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))', gap: '24px', marginBottom: '28px' }}>
        
        {/* Progresso por Disciplina */}
        <Card 
          title="Progresso por Disciplina" 
          action={
            <Button variant="secondary" size="sm" onClick={() => navigate('/subjects')}>
              Ver Todas
            </Button>
          }
        >
          {subject_progress.length === 0 ? (
            <EmptyState
              icon="📚"
              title="Nenhuma disciplina cadastrada"
              message="Cadastre suas disciplinas do semestre para acompanhar a evolução das tarefas."
              actionText="Cadastrar Disciplina"
              onAction={() => navigate('/subjects')}
            />
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {subject_progress.map((sub) => (
                <div key={sub.id} style={{ borderBottom: '1px solid var(--border)', paddingBottom: '12px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                    <span style={{ fontWeight: '600', fontSize: '14px' }}>{sub.name}</span>
                    <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                      {sub.completed_tasks} de {sub.total_tasks} concluídas
                    </span>
                  </div>
                  <ProgressBar 
                    progress={sub.progress} 
                    showPercentage={true} 
                  />
                </div>
              ))}
            </div>
          )}
        </Card>

        {/* Gráfico de Progresso (Seção 28) */}
        <Card title="Gráfico Comparativo de Progresso">
          {subject_progress.length === 0 ? (
            <p style={{ color: 'var(--text-muted)', fontSize: '13px', textAlign: 'center', padding: '30px' }}>
              Cadastre disciplinas para visualizar o gráfico comparativo.
            </p>
          ) : (
            <div>
              <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '16px' }}>
                Percentual de tarefas concluídas calculado sobre dados reais:
              </p>
              <Chart data={subject_progress} />
            </div>
          )}
        </Card>
      </div>

      {/* Próximas Tarefas */}
      <Card 
        title="Próximas Tarefas e Entregas Iminentes" 
        action={
          <Button variant="secondary" size="sm" onClick={() => navigate('/tasks')}>
            Gerenciar Tarefas
          </Button>
        }
      >
        {upcoming_tasks.length === 0 ? (
          <p style={{ color: 'var(--text-muted)', fontSize: '14px', textAlign: 'center', padding: '24px' }}>
            Nenhuma tarefa pendente com prazo próximo. Excelente! 🌟
          </p>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table className="tasks-table">
              <thead>
                <tr>
                  <th>Tarefa</th>
                  <th>Disciplina</th>
                  <th>Data Prevista</th>
                  <th>Urgência</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {upcoming_tasks.map((task) => {
                  const days = getDaysRemaining(task.due_date);
                  return (
                    <tr key={task.id}>
                      <td style={{ fontWeight: '600' }}>{task.title}</td>
                      <td>{task.subject_name || '-'}</td>
                      <td>{formatDate(task.due_date)}</td>
                      <td>
                        {days < 0 ? (
                          <span style={{ color: 'var(--danger)', fontWeight: '600' }}>⚠️ Atrasada</span>
                        ) : days === 0 ? (
                          <span style={{ color: 'var(--danger)', fontWeight: '600' }}>🔥 Vence hoje!</span>
                        ) : days <= 3 ? (
                          <span style={{ color: 'var(--warning)', fontWeight: '600' }}>⏳ {days} dia(s)</span>
                        ) : (
                          <span style={{ color: 'var(--text-muted)' }}>{days} dia(s)</span>
                        )}
                      </td>
                      <td>
                        <span className={getStatusBadgeClass(task.status)}>
                          {getStatusLabel(task.status)}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}
