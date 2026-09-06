import React from 'react';

export function Chart({ data = [], title = 'Progresso por Disciplina' }) {
  if (!data || data.length === 0) {
    return (
      <div className="chart-empty">
        <p style={{ color: 'var(--text-muted)', fontSize: '13px', textAlign: 'center', padding: '20px' }}>
          Nenhum dado disponível para exibir no gráfico.
        </p>
      </div>
    );
  }

  return (
    <div className="chart-container">
      {data.map((item) => {
        const pct = Math.min(100, Math.max(0, Number(item.progress) || 0));
        return (
          <div key={item.id || item.name} className="bar-chart-row">
            <span className="bar-chart-label" title={item.name}>
              {item.name}
            </span>
            <div className="bar-chart-bar-wrapper">
              <div 
                className="bar-chart-bar" 
                style={{ width: `${pct}%` }}
              />
            </div>
            <span className="bar-chart-value">
              {pct.toFixed(0)}%
            </span>
          </div>
        );
      })}
    </div>
  );
}
