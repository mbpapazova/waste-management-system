import { useEffect, useState } from 'react';
import { fetchUsers, createUser, updateUserRole, deleteUser } from '../api';

// Component for managing users
export default function UsersPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState('');

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('employee');

  // Load users from the server
  async function load() {
    try {
      setLoading(true);
      setErr('');
      const data = await fetchUsers();
      setItems(data || []);
    } catch (e) {
      setErr(e.message || 'Грешка при зареждане.');
    } finally {
      setLoading(false);
    }
  }

  //  Handle creation of a new user
  async function onCreate(e) {
    e.preventDefault();
    try {
      await createUser({ username, password, role });
      setUsername('');
      setPassword('');
      setRole('employee');
      await load();
      alert('✅ Потребителят е създаден.');
    } catch (e) {
      alert('❌ ' + (e.message || 'Грешка при създаване.'));
    }
  }

  // Handle role change
  async function onChangeRole(id, newRole) {
    try {
      await updateUserRole(id, newRole);
      await load();
    } catch (e) {
      alert('❌ ' + (e.message || 'Грешка при промяна на роля.'));
    }
  }

  // Handle deletion of a user
  async function onDelete(id) {
    if (!window.confirm('Сигурни ли сте, че искате да изтриете този потребител?')) return;
    try {
      await deleteUser(id);
      await load();
    } catch (e) {
      alert('❌ ' + (e.message || 'Грешка при изтриване.'));
    }
  }

  useEffect(() => { load(); }, []);

  return (
    <div style={{ padding: 16, maxWidth: 960, margin: '0 auto' }}>
      <h2>Потребители</h2>

      {err && <div style={{ color: 'red', marginBottom: 8 }}>{err}</div>}
      {loading && <div>Зареждане…</div>}

      {/* Form for adding new user */}
      <form onSubmit={onCreate} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr auto', gap: 8, margin: '12px 0' }}>
        <input
          placeholder="Потребителско име"
          value={username}
          onChange={e => setUsername(e.target.value)}
          required
        />
        <input
          type="password"
          placeholder="Парола"
          value={password}
          onChange={e => setPassword(e.target.value)}
          required
        />
        <select value={role} onChange={e => setRole(e.target.value)}>
          <option value="employee">Служител</option>
          <option value="supervisor">Супервайзър</option>
          <option value="admin">Администратор</option>
        </select>
        <button type="submit">+ Добави</button>
      </form>

      {/* Table */}
      <div style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr>
              <th style={th}>ID</th>
              <th style={th}>Потребител</th>
              <th style={th}>Роля</th>
              <th style={th}>Създаден</th>
              <th style={th}>Действия</th>
            </tr>
          </thead>
          <tbody>
            {items.map(u => (
              <tr key={u.id}>
                <td style={td}>{u.id}</td>
                <td style={td}>{u.username}</td>
                <td style={td}>
                  <select
                    value={u.role}
                    onChange={e => onChangeRole(u.id, e.target.value)}
                  >
                    <option value="employee">Служител</option>
                    <option value="supervisor">Супервайзър</option>
                    <option value="admin">Администратор</option>
                  </select>
                </td>
                <td style={td}>
                  {u.created_at ? new Date(u.created_at).toLocaleString() : '—'}
                </td>
                <td style={td}>
                  <button onClick={() => onDelete(u.id)}>Изтрий</button>
                </td>
              </tr>
            ))}
            {!items.length && !loading && (
              <tr><td style={td} colSpan={5}>Няма потребители</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

const th = { borderBottom: '1px solid #ddd', textAlign: 'left', padding: 8 };
const td = { borderBottom: '1px solid #eee', padding: 8 };
