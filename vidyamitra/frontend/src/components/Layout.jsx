import React, { useState } from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const NAV_ITEMS = [
  { path: '/dashboard', icon: 'bi-grid-1x2', label: 'Dashboard' },
  { path: '/resume', icon: 'bi-file-person', label: 'Resume' },
  { path: '/evaluate', icon: 'bi-bullseye', label: 'Evaluate' },
  { path: '/plan', icon: 'bi-map', label: 'Learning Plan' },
  { path: '/quiz', icon: 'bi-patch-question', label: 'Quiz' },
  { path: '/interview', icon: 'bi-mic', label: 'Interview' },
  { path: '/jobs', icon: 'bi-briefcase', label: 'Jobs' },
  { path: '/progress', icon: 'bi-graph-up', label: 'Progress' },
];

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = () => { logout(); navigate('/login'); };

  return (
    <div className="vm-layout">
      {/* Sidebar */}
      <aside className="vm-sidebar">
        <div className="vm-sidebar-brand">
          <span style={{ fontSize:'1.5rem' }}>🎓</span>
          VidyāMitra
        </div>

        <div className="vm-sidebar-label">Main Menu</div>
        {NAV_ITEMS.slice(0, 4).map(item => (
          <NavLink key={item.path} to={item.path} className={({ isActive }) => `vm-sidebar-link${isActive ? ' active' : ''}`}>
            <i className={`bi ${item.icon}`}></i>
            {item.label}
          </NavLink>
        ))}

        <div className="vm-sidebar-label">Tools</div>
        {NAV_ITEMS.slice(4).map(item => (
          <NavLink key={item.path} to={item.path} className={({ isActive }) => `vm-sidebar-link${isActive ? ' active' : ''}`}>
            <i className={`bi ${item.icon}`}></i>
            {item.label}
          </NavLink>
        ))}

        <div style={{ marginTop:'auto', paddingTop:'1rem', borderTop:'1px solid var(--vm-border)' }}>
          <div style={{ padding:'0.75rem', borderRadius:'var(--vm-radius-sm)', background:'var(--vm-gray-100)', marginBottom:'0.75rem' }}>
            <div style={{ fontWeight:600, fontSize:'0.875rem', color:'var(--vm-text)' }}>{user?.firstName} {user?.lastName}</div>
            <div style={{ fontSize:'0.75rem', color:'var(--vm-text-muted)' }}>@{user?.username}</div>
          </div>
          <button onClick={handleLogout} className="btn-vm-ghost w-100" style={{ width:'100%', justifyContent:'center' }}>
            <i className="bi bi-box-arrow-right"></i> Logout
          </button>
        </div>
      </aside>

      {/* Main content */}
      <main className="vm-main">
        <Outlet />
      </main>
    </div>
  );
}
