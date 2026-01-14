import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { fetchEvents, deleteEvent } from '../api';

const EVENT_LABELS = {
  emptied: 'Почистен',
  fill_update: 'Запълнен',
  maintenance: 'Поддръжка',
  moved: 'Преместен',
};

// Page to list and manage events
export default function EventsPage() {
  const [items, setItems] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const size = 20;
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState('');
  const [containerId, setContainerId] = useState('');
  const [searchParams] = useSearchParams();

  // Load events with optional container filter
  async function load(p = 1, containerOverride) {
    try {
      setLoading(true);
      setErr('');
      const data = await fetchEvents({ page: p, size, container_id: (containerOverride !== undefined ? containerOverride : containerId) || undefined });
      setItems(data.items || []);
      setTotal(data.total || 0);
      setPage(data.page || p);
    } catch (e) {
      setErr(e.message || 'Грешка при зареждане');
    } finally {
      setLoading(false);
    }
  }

  // Remove an event by ID
  async function remove(id) {
    if (!window.confirm('Да изтрием ли събитието?')) return;
    try {
      await deleteEvent(id);
      await load(page);
    } catch (e) {
      alert('Грешка: ' + (e.message || ''));
    }
  }

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => {
    const cid = searchParams.get('container_id');
    if (cid) {
      setContainerId(cid);
      load(1, cid);
    } else {
      load(1, '');
    }
  }, [searchParams]);

  const lastPage = Math.max(1, Math.ceil(total / size));

  return (
    <div style={{ padding: 16 }}>
      <h2>Събития</h2>

      <div style={{ display:'flex', gap:8, marginBottom:8, alignItems:'center' }}>
        <label>Контейнер:</label>
        <input value={containerId} onChange={e=>setContainerId(e.target.value)} placeholder="Филтър по контейнер" style={{ maxWidth:160 }} />
        <button onClick={()=>load(1)} disabled={loading}>Филтрирай</button>
        <button onClick={()=>{ setContainerId(''); load(1, ''); }}>Изчисти</button>
      </div>

      {err && <div style={{ color:'red' }}>{err}</div>}

      <div style={{ overflowX:'auto' }}>
        <table style={{ width:'100%', borderCollapse:'collapse' }}>
          <thead>
            <tr>
              <th style={th}>ID</th>
              <th style={th}>Контейнер</th>
              <th style={th}>Тип</th>
              <th style={th}>Стойност</th>
              <th style={th}>Бележки</th>
              <th style={th}>Създадено</th>
              <th style={th}>Действия</th>
            </tr>
          </thead>
          <tbody>
            {items.map(ev => (
              <tr key={ev.id}>
                <td style={td}>{ev.id}</td>
                <td style={td}>{ev.container_code || ev.container_id}</td>
                <td style={td}>{EVENT_LABELS[ev.event_type] || ev.event_type}</td>
                <td style={td}>
                  {ev.value != null
                    ? `${ev.value}${['emptied', 'fill_update'].includes(ev.event_type) ? '%' : ''}`
                    : ''}
                </td>
                <td style={td}>{ev.notes}</td>
                <td style={td}>{new Date(ev.created_at).toLocaleString()}</td>
                <td style={td}>
                  <button onClick={()=>remove(ev.id)}>Изтрий</button>
                </td>
              </tr>
            ))}
            {!items.length && !loading && (
              <tr><td style={td} colSpan={7}>Няма събития</td></tr>
            )}
          </tbody>
        </table>
      </div>

      <div style={{ display:'flex', gap:8, marginTop:8 }}>
        <button onClick={()=>load(Math.max(1, page-1))} disabled={page<=1}>Назад</button>
        <span>Стр. {page} / {lastPage} (общо {total})</span>
        <button onClick={()=>load(Math.min(lastPage, page+1))} disabled={page>=lastPage}>Напред</button>
      </div>
    </div>
  );
}

const th = { borderBottom:'1px solid #ddd', textAlign:'left', padding:'8px' };
const td = { borderBottom:'1px solid #eee', padding:'8px' };


