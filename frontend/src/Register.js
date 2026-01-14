import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

// Component for user registration
function Register() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('employee');
  const [message, setMessage] = useState('');
  const navigate = useNavigate();

  const REDIRECT_TO = '/dashboard';

  const handleRegister = async (e) => {
    e.preventDefault();
    setMessage('');

    // Call the registration API
    try {
      const base = process.env.REACT_APP_API_URL || '';
      const res = await fetch(`${base}/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password, role })
      });

      const data = await res.json();

      // If registration is successful, log the user in automatically
      if (res.ok) {
        const loginRes = await fetch(`${base}/login`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ username, password })
        });
        const loginData = await loginRes.json();

        // Store token and user info in localStorage
        if (loginRes.ok && loginData.token) {
          localStorage.setItem('token', loginData.token);
          try {
            const payload = JSON.parse(atob(loginData.token.split('.')[1] || ''));
            if (payload?.username) localStorage.setItem('username', payload.username);
            if (payload?.role) localStorage.setItem('role', payload.role);
            if (payload?.id) localStorage.setItem('userId', payload.id);
          } catch {}
          setMessage('Регистрацията е успешна! Пренасочване...');
          setTimeout(() => {
            navigate(REDIRECT_TO);
          }, 800);
        } else {
          setMessage('Регистрацията мина, но логинът се провали. Опитайте да влезете ръчно.');
          navigate('/');
        }
      } else {
        setMessage('Грешка: ' + (data.message || 'Неуспешна регистрация.'));
      }
    } catch {
      setMessage('Грешка при регистрация. Проверете мрежата.');
    }
  };

  return (
    <div style={{ minHeight:'100vh', display:'flex', alignItems:'center', justifyContent:'center', padding:'24px' }}>
      <div style={{ maxWidth: 380, width:'100%', background:'#fff', padding:24, borderRadius:12, boxShadow:'0 16px 40px rgba(0,0,0,0.12)' }}>
        <h2 style={{ marginTop:0, marginBottom:16, textAlign:'center' }}>Регистрация</h2>
        <form onSubmit={handleRegister} style={{ display:'flex', flexDirection:'column', gap:12 }}>
          <input
            type="text"
            placeholder="Потребителско име"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            required
          />
          <input
            type="password"
            placeholder="Парола"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          <select value={role} onChange={(e) => setRole(e.target.value)} style={{ padding: 10 }}>
            <option value="employee">Служител</option>
            <option value="admin">Администратор</option>
            <option value="supervisor">Супервайзър</option>
          </select>
          <button type="submit" style={{ alignSelf:'center', minWidth:140 }}>Регистрация</button>
        </form>
        {message && <p style={{ marginTop:12, color:'red', textAlign:'center' }}>{message}</p>}
        <p style={{ marginTop:18, textAlign:'center' }}>
          Имаш профил?{' '}
          <button
            type="button"
            onClick={() => navigate('/login')}
            style={{ background:'#1f7a3d', color:'#fff', padding:'8px 12px', border:'none', borderRadius:8 }}
          >
            Вход
          </button>
        </p>
      </div>
    </div>
  );
}

export default Register;
