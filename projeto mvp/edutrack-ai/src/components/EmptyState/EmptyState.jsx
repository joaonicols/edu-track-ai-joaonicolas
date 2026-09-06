import React from 'react';
import { Button } from '../Button/Button';

export function EmptyState({ 
  icon = '📭', 
  title = 'Nenhum registro encontrado', 
  message = 'Você ainda não possui itens cadastrados.', 
  actionText, 
  onAction 
}) {
  return (
    <div className="empty-state">
      <div className="empty-state-icon">{icon}</div>
      <h4>{title}</h4>
      <p>{message}</p>
      {actionText && onAction && (
        <Button variant="primary" onClick={onAction}>
          {actionText}
        </Button>
      )}
    </div>
  );
}
