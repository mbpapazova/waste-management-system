import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

// Component for user login
function Login() {
  const navigate = useNavigate();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState('');

  const REDIRECT_TO = '/';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage('');

    // Send login request to the server
    try {
      const base = process.env.REACT_APP_API_URL || '';
      const res = await fetch(`${base}/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password })
      });

      const data = await res.json().catch(() => ({}));

      // Handle server response
      if (res.ok) {
        const token = data.token;
        if (!token) {
          setMessage('Липсва токен.');
          return;
        }

        localStorage.setItem('token', token);

        // Decode JWT token to extract user info
        try {
          const payload = JSON.parse(atob(token.split('.')[1] || ''));
          if (payload?.username) localStorage.setItem('username', payload.username);
          if (payload?.role) localStorage.setItem('role', payload.role);
          if (payload?.id) localStorage.setItem('userId', payload.id);
        } catch (_) {}

        setMessage('Успешен вход! Пренасочване...');
        setTimeout(() => navigate(REDIRECT_TO), 800);

      } else {
        const serverMsg = data?.message || res.statusText || 'Грешка при вход.';
        setMessage('Грешка: ' + serverMsg);
      }

    } catch (error) {
      setMessage('Грешка при вход. Проверете мрежата.');
    }
  };

  return (
    <div style={{ minHeight:'100vh', display:'flex', alignItems:'center', justifyContent:'center', padding:'24px' }}>
      <div style={{ maxWidth: 380, width:'100%', background:'#fff', padding:24, borderRadius:12, boxShadow:'0 16px 40px rgba(0,0,0,0.12)' }}>
        <h2 style={{ marginTop:0, marginBottom:16, textAlign:'center' }}>Вход</h2>
        <form onSubmit={handleSubmit} style={{ display:'flex', flexDirection:'column', gap:12 }}>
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
          <button type="submit" style={{ alignSelf:'center', minWidth:140 }}>Вход</button>
        </form>

        {message && <p style={{ marginTop:12, color:'red', textAlign:'center' }}>{message}</p>}

        <p style={{ marginTop:18, textAlign:'center' }}>
          Нямаш акаунт?{' '}
          <button
            type="button"
            onClick={() => navigate('/register')}
            style={{ background:'#1f7a3d', color:'#fff', padding:'8px 12px', border:'none', borderRadius:8 }}
          >
            Регистрация
          </button>
        </p>
      </div>
    </div>
  );
}

export default Login;
