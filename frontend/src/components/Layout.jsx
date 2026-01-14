import React from 'react';
import { Outlet } from 'react-router-dom';
import NavBar from './NavBar';

// Component that defines the overall layout of the application
export default function Layout() {
  return (
    <div style={{ minHeight:'100vh', background:'var(--bg)' }}>
      <NavBar />
      <main style={{ maxWidth: 1200, margin:'0 auto', padding:'16px' }}>
        <Outlet />
      </main>
      <footer style={{ padding:'12px 16px', color:'#64748b', fontSize:12, textAlign:'center' }}>
        © {new Date().getFullYear()} Waste Portal — София
      </footer>
    </div>
  );
}

