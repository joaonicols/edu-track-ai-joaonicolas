import React from 'react';
import { useAuth } from '../../context/AuthContext';

export function Header({ onToggleSidebar, title = 'EduTrack AI' }) {
  const { user } = useAuth();
  const initials = user?.name 
    ? user.name.split(' ').map(n => n[0]).slice(0, 2).join('').toUpperCase()
    : 'ED';

  return (
    <header className="top-header">
      <div className="header-left">
        <button 
          className="mobile-toggle-btn" 
          onClick={onToggleSidebar}
          aria-label="Abrir Menu"
        >
          ☰
        </button>
        <span className="header-title">{title}</span>
      </div>

      <div className="header-right">
        <div className="user-profile-badge">
          <div className="user-avatar">{initials}</div>
          <div className="user-info">
            <span className="user-name">{user?.name || 'Estudante'}</span>
            <span className="user-role">{user?.email || 'estudante@edutrack.ai'}</span>
          </div>
        </div>
      </div>
    </header>
  );
}
