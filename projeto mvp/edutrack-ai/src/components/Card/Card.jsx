import React from 'react';

export function Card({ title, action, children, className = '', ...props }) {
  return (
    <div className={`card ${className}`.trim()} {...props}>
      {(title || action) && (
        <div className="card-header">
          {title && <h3 className="card-title">{title}</h3>}
          {action && <div className="card-action">{action}</div>}
        </div>
      )}
      {children}
    </div>
  );
}
