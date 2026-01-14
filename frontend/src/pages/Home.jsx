import React from 'react';
import { useNavigate } from 'react-router-dom';

// Home page component for the waste management portal
export default function Home() {
  const navigate = useNavigate();
  const token = localStorage.getItem('token');
  const role = localStorage.getItem('role');

  return (
    <div>
      <h1>Добре дошли в портала за управление на отпадъци</h1>
      <p>Следете контейнери, събития, абонати, маршрути, камиони и нарушения от едно място.</p>

      {!token ? (
        <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
          <button onClick={() => navigate('/login')}>Вход</button>
          <button onClick={() => navigate('/register')}>Регистрация</button>
        </div>
      ) : null}

      <div style={{ marginTop: 24, display: 'grid', gap: 12, gridTemplateColumns: 'repeat(auto-fit,minmax(240px,1fr))' }}>
        <Card icon="📊" title="Табло" onClick={() => navigate('/dashboard')} desc="KPI и тенденции." />
        <Card icon="🗑️" title="Контейнери" onClick={() => navigate('/containers')} desc="Статуси, запълване и адреси." />
        <Card icon="📅" title="Събития" onClick={() => navigate('/events')} desc="История на събитията." />
        <Card icon="🚛" title="Камиони" onClick={() => navigate('/trucks')} desc="Управление на камиони." />
        <Card icon="🗺️" title="Маршрути" onClick={() => navigate('/routes')} desc="Маршрути и спирки по дни." />
        <Card icon="👥" title="Абонати" onClick={() => navigate('/subscribers')} desc="Домакинства и фирми по контейнери." />
        <Card icon="⚠️" title="Нарушения" onClick={() => navigate('/violations')} desc="Сигнали, нарушения и санкции." />
        {role === 'admin' && (
          <Card icon="🛡️" title="Потребители" onClick={() => navigate('/users')} desc="Управление на роли." />
        )}
      </div>
    </div>
  );
}

// Card component for displaying navigation options
function Card({ title, desc, onClick, icon }) {
  return (
    <div
      onClick={onClick}
      style={{
        cursor: 'pointer',
        padding: 16,
        background: '#fff',
        border: '1px solid #e5e7eb',
        borderRadius: 12,
        boxShadow: '0 1px 2px rgba(0,0,0,0.04)',
        transition: 'transform 0.12s ease, box-shadow 0.12s ease',
      }}
      onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-3px)'; e.currentTarget.style.boxShadow = '0 8px 16px rgba(0,0,0,0.12)'; }}
      onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = '0 1px 2px rgba(0,0,0,0.04)'; }}
    >
      {icon && <div style={{ fontSize: 22, marginBottom: 4 }}>{icon}</div>}
      <h3 style={{ marginTop: 0 }}>{title}</h3>
      <p style={{ marginBottom: 0, color: '#475569' }}>{desc}</p>
    </div>
  );
}
