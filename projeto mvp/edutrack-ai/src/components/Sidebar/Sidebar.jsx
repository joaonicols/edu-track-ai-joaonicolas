import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

export function Sidebar({ isOpen, onClose }) {
  const { logout } = useAuth();

  const handleLogout = async (e) => {
    e.preventDefault();
    if (window.confirm('Deseja realmente sair da sua conta?')) {
      await logout();
    }
  };

  return (
    <aside className={`sidebar ${isOpen ? 'open' : ''}`}>
      <div className="sidebar-header">
        <div className="sidebar-brand-icon">🎓</div>
        <div className="sidebar-brand-text">
          <h1>EduTrack AI</h1>
          <span>Assistente Acadêmico</span>
        </div>
      </div>

      <ul className="sidebar-menu">
        <li>
          <NavLink 
            to="/dashboard" 
            className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
            onClick={onClose}
          >
            <span>📊</span> Dashboard
          </NavLink>
        </li>
        <li>
          <NavLink 
            to="/subjects" 
            className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
            onClick={onClose}
          >
            <span>📚</span> Minhas Disciplinas
          </NavLink>
        </li>
        <li>
          <NavLink 
            to="/tasks" 
            className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
            onClick={onClose}
          >
            <span>📝</span> Tarefas Acadêmicas
          </NavLink>
        </li>
        <li>
          <NavLink 
            to="/profile" 
            className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
            onClick={onClose}
          >
            <span>👤</span> Meu Perfil
          </NavLink>
        </li>
        <li style={{ marginTop: 'auto' }}>
          <a 
            href="#logout" 
            className="sidebar-link" 
            style={{ color: '#ef4444' }}
            onClick={handleLogout}
          >
            <span>🚪</span> Sair da Conta
          </a>
        </li>
      </ul>

      <div className="sidebar-footer">
        <div className="db-status-badge">
          <div className="status-dot" />
          <span>SQL Server Conectado</span>
        </div>
      </div>
    </aside>
  );
}
