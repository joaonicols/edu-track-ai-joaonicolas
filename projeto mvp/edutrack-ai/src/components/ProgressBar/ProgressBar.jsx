import React from 'react';
import { getProgressColorClass } from '../../utils/calculations';

export function ProgressBar({ progress = 0, label = '', showPercentage = true }) {
  const safeProgress = Math.min(100, Math.max(0, Number(progress) || 0));
  const colorClass = getProgressColorClass(safeProgress);

  return (
    <div className="progress-container">
      {(label || showPercentage) && (
        <div className="progress-labels">
          {label && <span className="progress-label">{label}</span>}
          {showPercentage && <span className="progress-value">{safeProgress.toFixed(1)}%</span>}
        </div>
      )}
      <div className="progress-track">
        <div 
          className={`progress-fill ${colorClass}`}
          style={{ width: `${safeProgress}%` }}
        />
      </div>
    </div>
  );
}
