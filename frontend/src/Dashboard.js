import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { fetchMetricsOverview, fetchAlerts } from './api';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const statusColor = {
  ok: '#16a34a',
  damaged: '#dc2626',
  missing: '#ea580c',
  maintenance: '#0ea5e9',
};

const metricConfigs = {
  avgFill: { key: 'avgFill', title: 'Среден % пълнота', color: '#0ea5e9' },
  damaged: { key: 'damaged', title: 'Повредени', color: '#dc2626' },
  missing: { key: 'missing', title: 'Липсващи', color: '#ea580c' },
  total: { key: 'total', title: 'Общо контейнери', color: '#0f172a' },
};

// Component to display alert cards
function AlertCard({ title, items, renderItem, emptyText }) {
  return (
    <div style={{ border: '1px solid #e2e8f0', borderRadius: 10, padding: 12, background: '#fff', flex: 1, minWidth: 280 }}>
      <div style={{ fontWeight: 700, marginBottom: 8 }}>{title}</div>
      {!items?.length && <div style={{ color: '#94a3b8' }}>{emptyText}</div>}
      <ul style={{ margin: 0, paddingLeft: 16 }}>
        {items?.map(renderItem)}
      </ul>
    </div>
  );
}

// Main Dashboard component
function Dashboard() {
  const navigate = useNavigate();
  const username = localStorage.getItem('username');
  const token = localStorage.getItem('token');

  const [days, setDays] = useState(7);
  const [data, setData] = useState(null);
  const [alerts, setAlerts] = useState({ damagedMissing: [], highFill: [] });
  const [loading, setLoading] = useState(false);
  const [loadingAlerts, setLoadingAlerts] = useState(false);
  const [err, setErr] = useState('');
  const [errAlerts, setErrAlerts] = useState('');
  const [activeMetric, setActiveMetric] = useState('avgFill'); 

  useEffect(() => {
    if (!token) navigate('/login');
  }, [token, navigate]);

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => {
    loadMetrics(days);
    loadAlerts();
  }, []);

  // Load metrics data
  async function loadMetrics(d = 7) {
    try {
      setLoading(true);
      setErr('');
      const res = await fetchMetricsOverview(d);
      setData(res);
    } catch (e) {
      setErr(e.message || 'Грешка при зареждане на метрики');
    } finally {
      setLoading(false);
    }
  }

  // Load alerts data
  async function loadAlerts() {
    try {
      setLoadingAlerts(true);
      setErrAlerts('');
      const res = await fetchAlerts();
      setAlerts(res || { damagedMissing: [], highFill: [] });
    } catch (e) {
      setErrAlerts(e.message || 'Грешка при зареждане на сигнали');
    } finally {
      setLoadingAlerts(false);
    }
  }

  // Handle logout
  const handleLogout = () => {
    localStorage.clear();
    navigate('/login');
  };

  const kpiStyle = {
    padding: '12px 16px',
    border: '1px solid #eee',
    borderRadius: 8,
    minWidth: 160,
    background: '#fff'
  };

  // Trend chart
  const avgFillTrend = data?.avgFillByDay || [];
  const damagedTrend = data?.damagedByDay || [];
  const missingTrend = data?.missingByDay || [];
  const totalTrend = data?.totalByDay || [];

  return (
    <div style={{ padding: 20 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
        <div>
          <h2 style={{ margin: 0 }}>Табло</h2>
          <p style={{ margin: 0 }}>Добре дошъл, <strong>{username}</strong>!</p>
        </div>
        <button onClick={handleLogout}>Изход</button>
      </div>

      {/* Period */} 
      <div style={{ margin: '8px 0', display: 'flex', gap: 8, alignItems: 'center' }}>
        <label>Период:</label>
        <select
          value={days}
          onChange={e => { const d = Number(e.target.value); setDays(d); loadMetrics(d); }}
        >
          <option value={7}>7 дни</option>
          <option value={14}>14 дни</option>
          <option value={30}>30 дни</option>
        </select>
        {loading && <span>Зареждане...</span>}
        {err && <span style={{ color: 'red' }}>{err}</span>}
      </div>

      {/* KPI */} 
      <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginBottom: 16 }}>
        <button onClick={()=>setActiveMetric('avgFill')} style={{ ...kpiStyle, borderColor: activeMetric==='avgFill' ? '#0ea5e9' : '#eee', cursor:'pointer' }}>
          <div style={{ fontSize: 12, color: '#666' }}>Среден % пълнота при изпразване</div>
          <div style={{ fontSize: 24, fontWeight: 700, color: '#0f172a' }}>
            {data?.avgFillAtEmpty != null ? `${data.avgFillAtEmpty}%` : '—'}
          </div>
        </button>
        <button onClick={()=>setActiveMetric('damaged')} style={{ ...kpiStyle, borderColor: activeMetric==='damaged' ? '#0ea5e9' : '#eee', cursor:'pointer' }}>
          <div style={{ fontSize: 12, color: '#666' }}>Повредени</div>
          <div style={{ fontSize: 24, fontWeight: 700, color: '#0f172a' }}>{data?.damagedCount ?? '—'}</div>
        </button>
        <button onClick={()=>setActiveMetric('missing')} style={{ ...kpiStyle, borderColor: activeMetric==='missing' ? '#0ea5e9' : '#eee', cursor:'pointer' }}>
          <div style={{ fontSize: 12, color: '#666' }}>Липсващи</div>
          <div style={{ fontSize: 24, fontWeight: 700, color: '#0f172a' }}>{data?.missingCount ?? '—'}</div>
        </button>
        <button onClick={()=>setActiveMetric('total')} style={{ ...kpiStyle, borderColor: activeMetric==='total' ? '#0ea5e9' : '#eee', cursor:'pointer' }}>
          <div style={{ fontSize: 12, color: '#666' }}>Общо контейнери</div>
          <div style={{ fontSize: 24, fontWeight: 700, color: '#0f172a' }}>{data?.totalContainers ?? '—'}</div>
        </button>
      </div>

      {/* Chart: by selected KPI */} 
      <div style={{ height: 320, border: '1px solid #eee', borderRadius: 8, padding: 8, background: '#fff' }}>
        <h4 style={{ margin: '4px 8px' }}>
          {activeMetric === 'avgFill' && `Изпразвания по дни (за ${data?.days ?? days} дни)`}
          {activeMetric === 'damaged' && `Повредени по дни (за ${data?.days ?? days} дни)`}
          {activeMetric === 'missing' && `Липсващи по дни (за ${data?.days ?? days} дни)`}
          {activeMetric === 'total' && `Общо контейнери по дни (за ${data?.days ?? days} дни)`}
        </h4>
        <ResponsiveContainer width="100%" height="85%">
          <BarChart
            data={
              activeMetric === 'avgFill' ? avgFillTrend
              : activeMetric === 'damaged' ? damagedTrend
              : activeMetric === 'missing' ? missingTrend
              : totalTrend
            }
          >
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis
              dataKey="date"
              tickFormatter={(v) => {
                const d = new Date(v);
                if (isNaN(d.getTime())) return v;
                return d.toLocaleDateString('bg-BG', { day: '2-digit', month: '2-digit' });
              }}
            />
            <YAxis allowDecimals={false} />
            <Tooltip />
            <Bar dataKey={activeMetric === 'avgFill' ? 'value' : 'count'} fill={metricConfigs[activeMetric]?.color || '#0ea5e9'} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Alerts */} 
      <div style={{ marginTop: 16 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
          <h3 style={{ margin: 0 }}>Сигнали</h3>
          {loadingAlerts && <span>Зареждане...</span>}
          {errAlerts && <span style={{ color: 'red' }}>{errAlerts}</span>}
        </div>
        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
          <AlertCard
            title="Повредени / липсващи / в поддръжка"
            items={alerts?.damagedMissing || []}
            emptyText="Няма проблемни контейнери."
            renderItem={(c) => (
              <li key={c.id} style={{ color: statusColor[c.status] || '#111' }}>
                {c.code} • {c.status} • { [c.street, c.number, c.district].filter(Boolean).join(', ') }
              </li>
            )}
          />
          <AlertCard
            title="Висока пълнота (≥85% за 48ч)"
            items={alerts?.highFill || []}
            emptyText="Няма високи пълноти."
            renderItem={(e) => (
              <li key={e.id}>
                {e.code} • {e.value}% • {new Date(e.created_at).toLocaleString()}
                {e.district ? ` • ${e.district}` : ''}
              </li>
            )}
          />
        </div>
      </div>
    </div>
  );
}

export default Dashboard;

