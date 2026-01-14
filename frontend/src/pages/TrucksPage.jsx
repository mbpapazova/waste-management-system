import { useEffect, useState } from 'react';
import { fetchTrucks, createTruck, deleteTruck } from '../api';

// Component for managing trucks
export default function TrucksPage() {
  const [items, setItems] = useState([]);
  const [name, setName] = useState('');
  const [plate, setPlate] = useState('');
  const [capacity, setCapacity] = useState('');
  const [msg, setMsg] = useState('');
  const [loading, setLoading] = useState(false);

  // Load trucks from the server
  async function load() {
    try {
      setLoading(true);
      setMsg('');
      const data = await fetchTrucks();
      setItems(data || []);
    } catch (e) {
      setMsg(e.message || 'Грешка при зареждане на камиони');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, []);

  // Handle creation of a new truck
  async function onCreate(e) {
    e.preventDefault();
    try {
      await createTruck({ name, plate, capacity_kg: capacity ? Number(capacity) : null });
      setName(''); setPlate(''); setCapacity('');
      await load();
    } catch (e) {
      setMsg(e.message || 'Грешка при създаване на камион');
    }
  }

  // Handle deletion of a truck
  async function onDelete(id) {
    if (!window.confirm('Изтриване на камион?')) return;
    try {
      await deleteTruck(id);
      await load();
    } catch (e) {
      alert(e.message || 'Грешка при изтриване на камион');
    }
  }

  return (
    <div style={{ padding: 16 }}>
      <h2>Камиони</h2>
      {msg && <div style={{ color:'red' }}>{msg}</div>}
      {loading && <div>Зареждане...</div>}

      <form onSubmit={onCreate} style={{ display: 'flex', gap: 8, flexWrap:'wrap', marginBottom: 12 }}>
        <input placeholder="Име" value={name} onChange={e=>setName(e.target.value)} required />
        <input placeholder="Рег. номер" value={plate} onChange={e=>setPlate(e.target.value)} required />
        <input placeholder="Капацитет (кг)" type="number" value={capacity} onChange={e=>setCapacity(e.target.value)} />
        <button type="submit">+ Добави</button>
      </form>

      <div style={{ overflowX:'auto' }}>
        <table style={{ width:'100%', borderCollapse:'collapse' }}>
          <thead>
            <tr>
              <th style={th}>ID</th>
              <th style={th}>Име</th>
              <th style={th}>Рег. номер</th>
              <th style={th}>Капацитет (кг)</th>
              <th style={th}>Статус</th>
              <th style={th}>Действия</th>
            </tr>
          </thead>
          <tbody>
            {items.map(t => (
              <tr key={t.id}>
                <td style={td}>{t.id}</td>
                <td style={td}>{t.name}</td>
                <td style={td}>{t.plate}</td>
                <td style={td}>{t.capacity_kg ?? '—'}</td>
                <td style={td}>{t.status}</td>
                <td style={td}>
                  <button onClick={() => onDelete(t.id)}>Изтрий</button>
                </td>
              </tr>
            ))}
            {!items.length && !loading && <tr><td colSpan={6} style={td}>Няма записи</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}

const th = { borderBottom:'1px solid #ddd', textAlign:'left', padding:8 };
const td = { borderBottom:'1px solid #eee', padding:8 };
