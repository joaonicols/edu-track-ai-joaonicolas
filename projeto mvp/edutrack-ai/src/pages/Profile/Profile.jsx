import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../services/api';
import { Card } from '../../components/Card/Card';
import { Button } from '../../components/Button/Button';

export function Profile() {
  const { user, logout } = useAuth();
  const [stats, setStats] = useState(null);

  useEffect(() => {
    async function loadStats() {
      try {
        const res = await api.dashboard.getData();
        if (res.success && res.data) {
          setStats(res.data.summary);
        }
      } catch {}
    }
    loadStats();
  }, []);

  const handleLogout = async () => {
    if (window.confirm('Tem certeza de que deseja encerrar a sua sessão?')) {
      await logout();
    }
  };

  return (
    <div>
      <div className="page-header-row">
        <div className="page-heading">
          <h2>Meu Perfil Acadêmico</h2>
          <p>Informações cadastrais e resumo da sua conta no EduTrack AI.</p>
        </div>
        <div>
          <Button variant="danger" onClick={handleLogout}>
            🚪 Sair da Conta
          </Button>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '24px' }}>
        {/* Dados do Estudante */}
        <Card title="Dados do Usuário">
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '20px' }}>
            <div 
              style={{
                width: '60px',
                height: '60px',
                borderRadius: '50%',
                backgroundColor: 'var(--primary-light)',
                color: 'var(--primary)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '24px',
                fontWeight: '700',
                border: '2px solid var(--primary-border)'
              }}
            >
              {user?.name ? user.name[0].toUpperCase() : 'E'}
            </div>
            <div>
              <h3 style={{ fontSize: '18px', fontWeight: '700' }}>{user?.name || 'Estudante'}</h3>
              <span style={{ fontSize: '13px', color: 'var(--text-muted)' }}>{user?.email || 'estudante@edutrack.ai'}</span>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', borderTop: '1px solid var(--border)', paddingTop: '16px' }}>
            <div>
              <span style={{ fontSize: '12px', color: 'var(--text-muted)', display: 'block' }}>Identificador Acadêmico (ID)</span>
              <code style={{ fontSize: '13px', background: '#f1f5f9', padding: '2px 6px', borderRadius: '4px' }}>
                {user?.id || 'usr-demo-01'}
              </code>
            </div>
            <div>
              <span style={{ fontSize: '12px', color: 'var(--text-muted)', display: 'block' }}>Perfil de Acesso</span>
              <span style={{ fontSize: '14px', fontWeight: '600' }}>Estudante (Graduação / Técnico)</span>
            </div>
          </div>
        </Card>

        {/* Integração de Banco de Dados */}
        <Card title="Infraestrutura e Banco de Dados">
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <div>
              <span style={{ fontSize: '12px', color: 'var(--text-muted)', display: 'block' }}>Banco de Dados Relacional</span>
              <span style={{ fontSize: '14px', fontWeight: '600', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <span className="status-dot" style={{ backgroundColor: '#10b981' }} />
                Microsoft SQL Server 2025 Express
              </span>
            </div>
            <div>
              <span style={{ fontSize: '12px', color: 'var(--text-muted)', display: 'block' }}>Instância e Catálogo</span>
              <code style={{ fontSize: '13px', background: '#f1f5f9', padding: '2px 6px', borderRadius: '4px' }}>
                localhost\SQLEXPRESS / EDUTRACK_DB
              </code>
            </div>
            <div>
              <span style={{ fontSize: '12px', color: 'var(--text-muted)', display: 'block' }}>Gerenciador de Banco de Dados</span>
              <span style={{ fontSize: '14px' }}>SQL Server Management Studio (SSMS)</span>
            </div>
            <div>
              <span style={{ fontSize: '12px', color: 'var(--text-muted)', display: 'block' }}>Camada Analítica</span>
              <span style={{ fontSize: '14px' }}>Python 3.14 (Módulo analyzer & insights)</span>
            </div>
          </div>
        </Card>

        {/* Resumo Estatístico */}
        {stats && (
          <Card title="Resumo Acadêmico Consolidado" style={{ gridColumn: '1 / -1' }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '16px', textAlign: 'center' }}>
              <div style={{ padding: '16px', background: '#f8fafc', borderRadius: '8px' }}>
                <span style={{ fontSize: '24px', fontWeight: '700', color: 'var(--primary)', display: 'block' }}>
                  {stats.total_subjects}
                </span>
                <span style={{ fontSize: '13px', color: 'var(--text-muted)' }}>Disciplinas em Curso</span>
              </div>

              <div style={{ padding: '16px', background: '#f8fafc', borderRadius: '8px' }}>
                <span style={{ fontSize: '24px', fontWeight: '700', color: 'var(--secondary)', display: 'block' }}>
                  {stats.total_tasks}
                </span>
                <span style={{ fontSize: '13px', color: 'var(--text-muted)' }}>Tarefas Registradas</span>
              </div>

              <div style={{ padding: '16px', background: '#f8fafc', borderRadius: '8px' }}>
                <span style={{ fontSize: '24px', fontWeight: '700', color: 'var(--warning)', display: 'block' }}>
                  {stats.pending_tasks + stats.in_progress_tasks}
                </span>
                <span style={{ fontSize: '13px', color: 'var(--text-muted)' }}>Tarefas Pendentes</span>
              </div>

              <div style={{ padding: '16px', background: '#f8fafc', borderRadius: '8px' }}>
                <span style={{ fontSize: '24px', fontWeight: '700', color: 'var(--success)', display: 'block' }}>
                  {stats.completed_tasks}
                </span>
                <span style={{ fontSize: '13px', color: 'var(--text-muted)' }}>Tarefas Concluídas</span>
              </div>
            </div>
          </Card>
        )}
      </div>
    </div>
  );
}
