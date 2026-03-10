import React from 'react';
import './Header.css';

interface HeaderProps {
  title: string;
  subtitle?: string;
  actions?: React.ReactNode;
}

/**
 * Header Component
 * 
 * Page header with title and optional actions.
 */
export const Header: React.FC<HeaderProps> = ({
  title,
  subtitle,
  actions,
}) => {
  return (
    <header className="header">
      <div className="header__content">
        <div className="header__text">
          <h1 className="header__title">{title}</h1>
          {subtitle && <p className="header__subtitle">{subtitle}</p>}
        </div>
        {actions && <div className="header__actions">{actions}</div>}
      </div>
    </header>
  );
};
