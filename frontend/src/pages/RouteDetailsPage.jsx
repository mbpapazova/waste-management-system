import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { fetchRoute, updateRouteStop } from '../api';

const routeStatusLabel = (s) => (
  s === 'planned' ? 'Планиран' :
  s === 'in_progress' ? 'В ход' :
  s === 'done' ? 'Приключен' : s
);

const stopStatusLabel = (s) => (
  s === 'planned' ? 'Планирана' :
  s === 'done' ? 'Обслужена' :
  s === 'skipped' ? 'Пропусната' : s
);

// Component for displaying route details and stops
export default function RouteDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [msg, setMsg] = useState('');
  const [loading, setLoading] = useState(false);

  // Load route details
  async function load() {
    try {
      setLoading(true);
      setMsg('');
      const res = await fetchRoute(id);
      setData(res);
    } catch (e) {
      setMsg(e.message || 'Грешка при зареждане');
    } finally {
      setLoading(false);
    }
  }

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { load(); }, [id]);

  // Mark a stop as done
  async function markDone(stopId) {
    try {
      await updateRouteStop(id, stopId, { status: 'done', completed_time: new Date().toISOString().slice(0,19).replace('T',' ') });
      await load();
    } catch (e) {
      alert(e.message || 'Грешка при обновяване');
    }
  }

  if (!data) return <div style={{ padding:16 }}>{loading ? 'Зареждане...' : msg || 'Няма данни.'}</div>;

  const { route, stops } = data;

  return (
    <div style={{ padding:16 }}>
      <button onClick={()=>navigate('/routes')} style={{ marginBottom:8 }}>← Назад</button>
      <h2>Маршрут: {route.name}</h2>
      <div style={{ marginBottom:12 }}>
        <div>Дата: {route.route_date ? new Date(route.route_date).toLocaleDateString() : ''}</div>
        <div>Камион: {route.truck_name ? `${route.truck_name} (${route.truck_plate})` : '—'}</div>
        <div>Статус: {routeStatusLabel(route.status)}</div>
      </div>

      {msg && <div style={{ color:'red' }}>{msg}</div>}

      <div style={{ overflowX:'auto' }}>
        <table style={{ width:'100%', borderCollapse:'collapse' }}>
          <thead>
            <tr>
              <th style={th}>#</th>
              <th style={th}>Контейнер</th>
              <th style={th}>Статус</th>
              <th style={th}>Планирано</th>
              <th style={th}>Изпълнено</th>
              <th style={th}>Действия</th>
            </tr>
          </thead>
          <tbody>
            {stops.map(s => (
              <tr key={s.id}>
                <td style={td}>{s.sequence}</td>
                <td style={td}>{s.container_code || s.container_id}</td>
                <td style={td}>{stopStatusLabel(s.status)}</td>
                <td style={td}>{s.planned_time ? new Date(s.planned_time).toLocaleString() : '—'}</td>
                <td style={td}>{s.completed_time ? new Date(s.completed_time).toLocaleString() : '—'}</td>
                <td style={td}>
                  {s.status !== 'done' && (
                    <button onClick={()=>markDone(s.id)}>Маркирай изпълнена</button>
                  )}
                </td>
              </tr>
            ))}
            {!stops.length && <tr><td colSpan={6} style={td}>Няма спирки</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}

const th = { borderBottom:'1px solid #ddd', textAlign:'left', padding:8 };
const td = { borderBottom:'1px solid #eee', padding:8 };
