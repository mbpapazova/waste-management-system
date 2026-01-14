import React, { useEffect, useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';

export default function NavBar() {
  const navigate = useNavigate();
  const token = localStorage.getItem('token');
  const username = localStorage.getItem('username');
  const role = localStorage.getItem('role');

  const [open, setOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  // Window resize listener to handle mobile view
  useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth < 900);
    onResize();
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  // Logout function
  function logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('username');
    localStorage.removeItem('role');
    localStorage.removeItem('userId');
    navigate('/login');
  }

  // Style for navigation links
  const link = ({ isActive }) => ({
    padding: '10px 12px 6px',
    textDecoration: 'none',
    color: isActive ? '#ffffffff' : '#ffffffff',
    fontWeight: isActive ? 700 : 500,
    borderBottom: isActive ? '2px solid rgba(255,255,255,0.9)' : '2px solid transparent',
    display: 'block'
  });

  const navLink = (to, label) => (
    <NavLink
      to={to}
      style={link}
      onClick={() => { if (isMobile) setOpen(false); }}
    >
      {label}
    </NavLink>
  );

  const showMenu = token && (!isMobile || open);

  return (
    <header style={{
      position: 'sticky', top: 0, zIndex: 2000,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: 12,
      padding: '10px 16px',
      background: 'linear-gradient(90deg, #1d942dff, #6bcf7e)',
      borderBottom: '1px solid rgba(0,0,0,0.05)',
      boxShadow: '0 6px 16px rgba(0,0,0,0.08)'
    }}>
      <div style={{ display:'flex', alignItems:'center', gap:10 }}>
        <NavLink to="/" style={{ ...link({isActive:false}), color:'#111', fontWeight:800, display:'flex', alignItems:'center', gap:8 }}>
          <img
            src="/logo.png"
            alt="Лого"
            style={{ height: isMobile ? 48 : 64, width: isMobile ? 48 : 64, objectFit: 'contain', display:'block' }}
          />
          <span style={{ display:'none' }}>Waste Portal</span>
        </NavLink>
        {token && (
          <button
            onClick={() => setOpen(o => !o)}
            style={{
              background: 'rgba(255,255,255,0.2)',
              color: '#fff',
              border: '1px solid rgba(255,255,255,0.4)',
              borderRadius: 10,
              padding: '8px 10px',
              display: isMobile ? 'inline-flex' : 'none',
              alignItems: 'center',
              justifyContent: 'center'
            }}
          >
            ☰
          </button>
        )}
      </div>

      {token && (
        <nav style={{
          display: showMenu ? 'flex' : 'none',
          position: isMobile ? 'fixed' : 'static',
          top: isMobile ? 72 : 'auto',
          left: isMobile ? 12 : 'auto',
          right: isMobile ? 12 : 'auto',
          flexDirection: isMobile ? 'column' : 'row',
          gap: isMobile ? 14 : 12,
          padding: isMobile ? 16 : 0,
          background: isMobile ? '#6bcf7daf' : 'transparent',
          borderRadius: isMobile ? 14 : 0,
          backdropFilter: isMobile ? 'blur(6px)' : 'none',
          boxShadow: isMobile ? '0 16px 30px rgba(0,0,0,0.15)' : 'none',
          alignItems: isMobile ? 'flex-start' : 'flex-end',
          justifyContent: isMobile ? 'flex-start' : 'flex-start'
        }}>
          {navLink('/', 'Начало')}
          {navLink('/dashboard', 'Табло')}
          {navLink('/containers', 'Контейнери')}
          {navLink('/events', 'Събития')}
          {navLink('/trucks', 'Камиони')}
          {navLink('/routes', 'Маршрути')}
          {navLink('/subscribers', 'Абонати')}
          {navLink('/violations', 'Нарушения')}
          {role === 'admin' && navLink('/users', 'Потребители')}
        </nav>
      )}

      <div style={{ display:'flex', gap:8, alignItems:'center', justifyContent:'flex-end' }}>
        {!token ? (
          <>
            <NavLink to="/login" style={link}>Вход</NavLink>
            <NavLink to="/register" style={link}>Регистрация</NavLink>
          </>
        ) : (
          <>
            <span style={{ color:'#f8fff2', fontWeight:600 }}>{username}</span>
            <button onClick={logout} style={{ padding:'6px 12px', borderRadius:8, background:'#1f7a3d', color:'#fff', border:'1px solid rgba(255,255,255,0.4)' }}>Изход</button>
          </>
        )}
      </div>
    </header>
  );
}
