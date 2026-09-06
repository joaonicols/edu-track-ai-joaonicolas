import React from 'react';
import { ProgressBar } from '../ProgressBar/ProgressBar';
import { Button } from '../Button/Button';
import { formatDate } from '../../utils/calculations';

export function SubjectCard({ subject, onEdit, onDelete }) {
  const {
    id,
    name,
    professor,
    workload,
    description,
    start_date,
    end_date,
    total_tasks = 0,
    completed_tasks = 0,
    progress = 0
  } = subject;

  return (
    <div className="subject-card">
      <div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px' }}>
          <h3 style={{ fontSize: '17px', fontWeight: '700', color: 'var(--text-main)' }}>{name}</h3>
          <span style={{ fontSize: '12px', color: 'var(--text-muted)', background: '#f1f5f9', padding: '2px 8px', borderRadius: '4px', fontWeight: '600' }}>
            {workload}h
          </span>
        </div>

        {professor && (
          <p style={{ fontSize: '13px', color: 'var(--text-muted)', marginBottom: '6px' }}>
            👨‍🏫 <strong>Professor:</strong> {professor}
          </p>
        )}

        {description && (
          <p style={{ fontSize: '13px', color: '#475569', margin: '8px 0', lineHeight: '1.4' }}>
            {description}
          </p>
        )}

        {(start_date || end_date) && (
          <p style={{ fontSize: '12px', color: 'var(--text-light)', marginBottom: '12px' }}>
            📅 {formatDate(start_date)} até {formatDate(end_date)}
          </p>
        )}

        <ProgressBar 
          progress={progress} 
          label={`${completed_tasks} de ${total_tasks} tarefas`} 
        />
      </div>

      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px', marginTop: '16px', paddingTop: '12px', borderTop: '1px solid var(--border)' }}>
        <Button variant="secondary" size="sm" onClick={() => onEdit(subject)}>
          ✏️ Editar
        </Button>
        <Button variant="danger" size="sm" onClick={() => onDelete(subject)}>
          🗑️ Excluir
        </Button>
      </div>
    </div>
  );
}
