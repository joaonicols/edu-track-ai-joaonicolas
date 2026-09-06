import React from 'react';

export function Loading({ message = 'Carregando dados...' }) {
  return (
    <div className="loading-spinner">
      <div className="spinner" />
      <span style={{ color: 'var(--text-muted)', fontSize: '14px' }}>{message}</span>
    </div>
  );
}
