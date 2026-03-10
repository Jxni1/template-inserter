import React from 'react';
import { Outlet } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import './Layout.css';

/**
 * Layout Component
 * 
 * Main layout wrapper combining Sidebar and content area.
 */
export const Layout: React.FC = () => {
  return (
    <div className="layout">
      <Sidebar />
      <main className="layout__main">
        <Outlet />
      </main>
    </div>
  );
};
