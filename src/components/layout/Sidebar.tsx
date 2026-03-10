import React from 'react';
import { NavLink } from 'react-router-dom';
import './Sidebar.css';

/**
 * Sidebar Navigation Component
 * 
 * Main navigation for the admin dashboard.
 */
export const Sidebar: React.FC = () => {
  return (
    <aside className="sidebar">
      <div className="sidebar__header">
        <div className="sidebar__logo">
          <span className="sidebar__logo-icon">⚡</span>
          <span className="sidebar__logo-text">Swizz Admin</span>
        </div>
      </div>
      
      <nav className="sidebar__nav">
        <div className="sidebar__section">
          <span className="sidebar__section-title">Templates</span>
          <NavLink
            to="/templates"
            className={({ isActive }) =>
              `sidebar__link ${isActive ? 'sidebar__link--active' : ''}`
            }
          >
            <span className="sidebar__link-icon">📄</span>
            <span>Web Templates</span>
          </NavLink>
        </div>
      </nav>
      
      <div className="sidebar__footer">
        <div className="sidebar__user">
          <div className="sidebar__user-avatar">👤</div>
          <div className="sidebar__user-info">
            <span className="sidebar__user-name">Administrator</span>
            <span className="sidebar__user-role">Super Admin</span>
          </div>
        </div>
      </div>
    </aside>
  );
};
