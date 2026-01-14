import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { fetchRoutes, fetchTrucks, createRoute, fetchContainers } from '../api';

const typeLabel = (v) => (
  v === 'mixed' ? 'Смесени' :
  v === 'paper' ? 'Хартия' :
  v === 'plastic' ? 'Пластмаса' :
  v === 'glass' ? 'Стъкло' :
  v === 'bio' ? 'Био' : v
);

const routeStatusLabel = (s) => (
  s === 'planned' ? 'Планиран' :
  s === 'in_progress' ? 'В ход' :
  s === 'done' ? 'Приключен' : s
);

// Page for managing routes
export default function RoutesPage() {
  const navigate = useNavigate();
  const [routes, setRoutes] = useState([]);
  const [trucks, setTrucks] = useState([]);
  const [containers, setContainers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState('');

  const [filterDate, setFilterDate] = useState('');
  const [filterTruck, setFilterTruck] = useState('');

  const [name, setName] = useState('');
  const [date, setDate] = useState('');
  const [truckId, setTruckId] = useState('');
  const [selectedContainers, setSelectedContainers] = useState([]); 

  // Load routes with optional filters
  async function loadRoutes(params = {}) {
    setLoading(true);
    setMsg('');
    try {
      const data = await fetchRoutes(params);
      setRoutes(data || []);
    } catch (e) {
      setMsg(e.message || 'Грешка при зареждане');
    } finally {
      setLoading(false);
    }
  }

  // Load reference data: trucks and containers
  async function loadRefs() {
    try {
      const [t, c] = await Promise.all([
        fetchTrucks(),
        fetchContainers({ size: 300 }),
      ]);
      setTrucks(t || []);
      setContainers(c?.items || []);
    } catch (e) {
      setMsg(e.message || 'Грешка при зареждане на данни');
    }
  }

  useEffect(() => {
    loadRoutes();
    loadRefs();
  }, []);

  // Get selected container objects for display
  const selectedContainerObjects = useMemo(
    () => selectedContainers
      .map(id => containers.find(c => c.id === id))
      .filter(Boolean),
    [selectedContainers, containers]
  );

  // Toggle container selection
  const toggleContainer = (id) => {
    setSelectedContainers(prev => {
      if (prev.includes(id)) return prev.filter(x => x !== id);
      return [...prev, id];
    });
  };

  // Route creation handler
  async function onCreate(e) {
    e.preventDefault();
    if (!truckId) {
      setMsg('Избери камион за маршрута.');
      return;
    }
    try {
      const stops = selectedContainers.map((id, idx) => ({ container_id: id, sequence: idx + 1 }));
      await createRoute({
        name,
        route_date: date,
        truck_id: Number(truckId),
        stops,
      });
      setName(''); setDate(''); setTruckId(''); setSelectedContainers([]);
      await loadRoutes({ date: filterDate, truck_id: filterTruck || undefined });
    } catch (e) {
      setMsg(e.message || 'Грешка при създаване на маршрут');
    }
  }

  return (
    <div style={{ padding: 16, display:'grid', gap:12 }}>
      <h2>Маршрути</h2>
      {msg && <div style={{ color:'red' }}>{msg}</div>}
      {loading && <div>Зареждане...</div>}

      {/* Filters */}
      <div style={{ display:'flex', gap:8, flexWrap:'wrap' }}>
        <input type="date" value={filterDate} onChange={e=>setFilterDate(e.target.value)} />
        <select value={filterTruck} onChange={e=>setFilterTruck(e.target.value)}>
          <option value="">Всички камиони</option>
          {trucks.map(t => <option key={t.id} value={t.id}>{t.name} ({t.plate})</option>)}
        </select>
        <button onClick={()=>loadRoutes({ date: filterDate || undefined, truck_id: filterTruck || undefined })}>Филтрирай</button>
        <button onClick={()=>{setFilterDate(''); setFilterTruck(''); loadRoutes();}}>Изчисти</button>
      </div>

      {/* Form for new route */}
      <form onSubmit={onCreate} style={{ border:'1px solid #e5e7eb', borderRadius:8, padding:12, background:'#fff', display:'grid', gap:8 }}>
        <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(200px,1fr))', gap:8 }}>
          <input placeholder="Име" value={name} onChange={e=>setName(e.target.value)} required />
          <input type="date" value={date} onChange={e=>setDate(e.target.value)} required />
          <select value={truckId} onChange={e=>setTruckId(e.target.value)} required>
            <option value="">Избери камион</option>
            {trucks.map(t => <option key={t.id} value={t.id}>{t.name} ({t.plate})</option>)}
          </select>
        </div>

        <div style={{ display:'grid', gridTemplateColumns:'2fr 1fr', gap:12, alignItems:'start' }}>
          <div style={{ maxHeight:280, overflow:'auto', border:'1px solid #e5e7eb', borderRadius:8, padding:8 }}>
            <div style={{ fontWeight:600, marginBottom:6 }}>Избери контейнери (по реда на селекцията):</div>
            <table style={{ width:'100%', borderCollapse:'collapse', fontSize:13 }}>
              <thead>
                <tr>
                  <th style={thMini}></th>
                  <th style={thMini}>Код</th>
                  <th style={thMini}>Тип</th>
                  <th style={thMini}>Адрес</th>
                </tr>
              </thead>
              <tbody>
                {containers.map(c => (
                  <tr key={c.id}>
                    <td style={tdMini}>
                      <input
                        type="checkbox"
                        checked={selectedContainers.includes(c.id)}
                        onChange={()=>toggleContainer(c.id)}
                      />
                    </td>
                    <td style={tdMini}>{c.code}</td>
                    <td style={tdMini}>{typeLabel(c.type)}</td>
                    <td style={tdMini}>{[c.street, c.number, c.district].filter(Boolean).join(', ')}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div style={{ border:'1px solid #e5e7eb', borderRadius:8, padding:8 }}>
            <div style={{ fontWeight:600, marginBottom:6 }}>Маршрут (последователност):</div>
            {!selectedContainerObjects.length && <div style={{ color:'#94a3b8' }}>Няма избрани контейнери.</div>}
            <ol style={{ paddingLeft:18, margin:0 }}>
              {selectedContainerObjects.map((c, idx) => (
                <li key={c.id} style={{ marginBottom:4 }}>
                  {c.code} — {typeLabel(c.type)} ({[c.street, c.number, c.district].filter(Boolean).join(', ')})
                  <button style={{ marginLeft:8 }} type="button" onClick={()=>toggleContainer(c.id)}>Премахни</button>
                </li>
              ))}
            </ol>
          </div>
        </div>

        <div>
          <button type="submit">+ Създай маршрут</button>
        </div>
      </form>

      {/* Routes list */}
      <div style={{ overflowX:'auto' }}>
        <table style={{ width:'100%', borderCollapse:'collapse' }}>
          <thead>
            <tr>
              <th style={th}>ID</th>
              <th style={th}>Име</th>
              <th style={th}>Дата</th>
              <th style={th}>Камион</th>
              <th style={th}>Статус</th>
              <th style={th}># Спирки</th>
              <th style={th}>Действия</th>
            </tr>
          </thead>
          <tbody>
            {routes.map(r => (
              <tr key={r.id}>
                <td style={td}>{r.id}</td>
                <td style={td}>{r.name}</td>
                <td style={td}>{r.route_date ? new Date(r.route_date).toLocaleDateString() : ''}</td>
                <td style={td}>{r.truck_name ? `${r.truck_name} (${r.truck_plate})` : '—'}</td>
                <td style={td}>{routeStatusLabel(r.status)}</td>
                <td style={td}>{r.stops_count ?? '0'}</td>
                <td style={td}>
                  <button onClick={()=>navigate(`/routes/${r.id}`)}>Преглед</button>
                </td>
              </tr>
            ))}
            {!routes.length && !loading && <tr><td colSpan={7} style={td}>Няма маршрути</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}

const th = { borderBottom:'1px solid #ddd', textAlign:'left', padding:8 };
const td = { borderBottom:'1px solid #eee', padding:8 };
const thMini = { borderBottom:'1px solid #eee', textAlign:'left', padding:'4px' };
const tdMini = { borderBottom:'1px solid #f1f5f9', padding:'4px', fontSize:12 };
