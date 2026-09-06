import React from 'react';
import { Button } from '../Button/Button';
import { formatDate, getStatusLabel, getStatusBadgeClass, getDaysRemaining } from '../../utils/calculations';

export function TaskCard({ task, onEdit, onDelete, onStatusChange }) {
  const { id, title, description, subject_name, due_date, status } = task;
  const days = getDaysRemaining(due_date);

  const getUrgencyText = () => {
    if (status === 'completed') return null;
    if (days < 0) return <span style={{ color: 'var(--danger)', fontWeight: '600' }}>⚠️ Em atraso ({Math.abs(days)}d)</span>;
    if (days === 0) return <span style={{ color: 'var(--danger)', fontWeight: '600' }}>🔥 Vence hoje!</span>;
    if (days <= 3) return <span style={{ color: 'var(--warning)', fontWeight: '600' }}>⏳ Vence em {days} dias</span>;
    return <span style={{ color: 'var(--text-muted)' }}>Prazo: {formatDate(due_date)}</span>;
  };

  const handleToggleNextStatus = () => {
    let nextStatus = 'pending';
    if (status === 'pending') nextStatus = 'in_progress';
    else if (status === 'in_progress') nextStatus = 'completed';
    else nextStatus = 'pending';
    onStatusChange(id, nextStatus);
  };

  return (
    <div className="card" style={{ marginBottom: '14px', borderLeft: status === 'completed' ? '4px solid var(--success)' : status === 'in_progress' ? '4px solid var(--primary)' : '4px solid var(--warning)' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '12px', flexWrap: 'wrap' }}>
        <div style={{ flex: 1, minWidth: '220px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
            <span style={{ fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.5px', background: 'var(--primary-light)', color: 'var(--primary)', padding: '2px 6px', borderRadius: '4px', fontWeight: '700' }}>
              {subject_name || 'Disciplina'}
            </span>
            <div style={{ fontSize: '12px' }}>{getUrgencyText()}</div>
          </div>
          <h4 style={{ fontSize: '16px', fontWeight: '600', color: 'var(--text-main)', textDecoration: status === 'completed' ? 'line-through' : 'none' }}>
            {title}
          </h4>
          {description && (
            <p style={{ fontSize: '13px', color: 'var(--text-muted)', marginTop: '4px' }}>
              {description}
            </p>
          )}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <button
            onClick={handleToggleNextStatus}
            className={getStatusBadgeClass(status)}
            style={{ cursor: 'pointer', border: 'none' }}
            title="Clique para avançar o status"
          >
            {status === 'completed' ? '✓ ' : status === 'in_progress' ? '⚡ ' : '⏳ '}
            {getStatusLabel(status)}
          </button>

          <Button variant="secondary" size="sm" onClick={() => onEdit(task)}>
            ✏️
          </Button>
          <Button variant="danger" size="sm" onClick={() => onDelete(task)}>
            🗑️
          </Button>
        </div>
      </div>
    </div>
  );
}
