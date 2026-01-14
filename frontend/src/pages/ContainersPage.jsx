import { useEffect, useRef, useState } from 'react';
import { fetchContainers, updateContainerStatus, deleteContainer } from '../api';
import { useNavigate } from 'react-router-dom';
import ContainersMap from '../components/ContainersMap';
import EventSelector from '../components/EventSelector';

const STATUS_OPTIONS = [
  { value: 'ok', label: 'В норма' },
  { value: 'damaged', label: 'Повреден' },
  { value: 'missing', label: 'Липсващ' },
];

const TYPE_OPTIONS = [
  { value: '', label: 'Всички' },
  { value: 'mixed', label: 'Смесени' },
  { value: 'paper', label: 'Хартия' },
  { value: 'plastic', label: 'Пластмаса' },
  { value: 'glass', label: 'Стъкло' },
  { value: 'bio', label: 'Био' },
];

const statusLabel = (v) => STATUS_OPTIONS.find(o => o.value === v)?.label || v;
const typeLabel = (v) => TYPE_OPTIONS.find(o => o.value === v)?.label || v;

// Global page for managing containers
export default function ContainersPage() {
  const [items, setItems] = useState([]);
  const [total, setTotal] = useState(0);
  const [q, setQ] = useState('');
  const [type, setType] = useState('');
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const size = 20;
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState('');
  const navigate = useNavigate();
  const mapRef = useRef(null);

  // Load containers with current filters and paging
  async function load(p = 1) {
    try {
      setLoading(true);
      setErr('');
      const data = await fetchContainers({ q, type, status, page: p, size });
      setItems(data.items || []);
      setTotal(data.total || 0);
      setPage(data.page || p);
    } catch (e) {
      setErr(e.message || 'Грешка при зареждане');
    } finally {
      setLoading(false);
    }
  }

  // Initial load
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => {
    load(1);
  }, []);

  const lastPage = Math.max(1, Math.ceil(total / size));

  const scrollToMap = () => {
    if (mapRef.current) {
      mapRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  // Delete container
  async function onDelete(id) {
    if (!window.confirm('Сигурни ли сте, че искате да изтриете този контейнер?')) return;
    try {
      await deleteContainer(id);
      await load(page);
    } catch (e) {
      alert('Грешка: ' + (e.message || ''));
    }
  }

  return (
    <div style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
        <h2 style={{ margin: 0 }}>Контейнери</h2>
        <div style={{ display: 'flex', gap: 8 }}>
          <button onClick={() => navigate('/containers/new')}>+ Нов контейнер</button>
          <button onClick={scrollToMap}>Към картата</button>
        </div>
      </div>

      {/* Filters */}
      <div style={{
        display: 'flex',
        gap: 8,
        flexWrap: 'wrap',
        padding: 12,
        border: '1px solid #e5e7eb',
        borderRadius: 10,
        background: '#f8fafc'
      }}>
        <input
          value={q}
          onChange={e => setQ(e.target.value)}
          placeholder="Код / улица / квартал"
          style={{ padding: 8, minWidth: 180, borderRadius: 8, border: '1px solid #d4d4d8' }}
        />
        <select value={type} onChange={e => setType(e.target.value)} style={selectStyle}>
          {TYPE_OPTIONS.map(opt => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
        </select>
        <select value={status} onChange={e => setStatus(e.target.value)} style={selectStyle}>
          <option value="">Всички статуси</option>
          {STATUS_OPTIONS.map(opt => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
        </select>
        <button onClick={() => load(1)} disabled={loading}>Филтрирай</button>
        <button onClick={() => { setQ(''); setType(''); setStatus(''); load(1); }}>Изчисти</button>
        {loading && <span>Зарежда...</span>}
        {err && <span style={{ color: 'red' }}>{err}</span>}
      </div>

      {/* Map */}
      <div ref={mapRef} style={{ border: '1px solid #e5e7eb', borderRadius: 10, padding: 12, background: '#fff' }}>
        <h3 style={{ marginTop: 0 }}>Карта на контейнерите</h3>
        <div style={{ height: 500 }}>
          <ContainersMap items={items} />
        </div>
      </div>

      {/* Table in map */}
      <div style={{ border: '1px solid #e5e7eb', borderRadius: 10, padding: 12, background: '#fff' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
          <h3 style={{ margin: 0 }}>Списък с контейнери ({total})</h3>
          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            <button onClick={() => load(Math.max(1, page - 1))} disabled={page <= 1}>Назад</button>
            <span>Стр. {page} / {lastPage}</span>
            <button onClick={() => load(Math.min(lastPage, page + 1))} disabled={page >= lastPage}>Напред</button>
          </div>
        </div>
        <div style={{ overflowX: 'auto', overflowY: 'auto', maxHeight: 460 }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead style={{ position: 'sticky', top: 0, background: '#f8fafc', zIndex: 1 }}>
              <tr>
                <th style={th}>Код</th>
                <th style={th}>Тип</th>
                <th style={th}>Капацитет (L)</th>
                <th style={th}>Адрес</th>
                <th style={th}>Абонати</th>
                <th style={th}>Запълване (%)</th>
                <th style={th}>Статус</th>
                <th style={th}>Смяна статус</th>
                <th style={th}>Събитие</th>
                <th style={th}>Действия</th>
              </tr>
            </thead>
            <tbody>
              {items.map((c, idx) => (
                <tr key={c.id} style={{ background: idx % 2 ? '#f9fafb' : 'transparent' }}>
                  <td style={td}>{c.code}</td>
                  <td style={td}>{typeLabel(c.type)}</td>
                  <td style={td}>{c.capacity_liters}</td>
                  <td style={td}>{[c.street, c.number, c.district].filter(Boolean).join(', ')}</td>
                  <td style={td}>
                    <button
                      style={{ padding: '4px 8px' }}
                      onClick={() => navigate(`/subscribers?container_id=${c.id}`)}
                    >
                      Абонати ({c.subscriber_count ?? 0})
                    </button>
                  </td>
                  <td style={td}>{c.fill_level != null ? `${c.fill_level}%` : '—'}</td>
                  <td style={tdStatus(c.status)}>{statusLabel(c.status)}</td>
                  <td style={td}>
                    <select
                      value={c.status}
                      onChange={async (e) => {
                        try {
                          await updateContainerStatus(c.id, e.target.value);
                          await load(page);
                        } catch (err) {
                          alert('Грешка: ' + (err.message || ''));
                        }
                      }}
                      style={selectStyle}
                    >
                      {STATUS_OPTIONS.map(opt => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
                    </select>
                  </td>
                  <td style={td}>
                    <EventSelector containerId={c.id} onDone={() => load(page)} />
                  </td>
                  <td style={td}>
                    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                      <button onClick={() => navigate(`/containers/${c.id}/edit`)}>Редактирай</button>
                      <button onClick={() => onDelete(c.id)}>Изтрий</button>
                    </div>
                  </td>
                </tr>
              ))}
              {!items.length && !loading && (
                <tr>
                  <td style={td} colSpan={10}>Няма контейнери</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

const th = { borderBottom: '1px solid #ddd', textAlign: 'left', padding: 8, fontWeight: 700 };
const td = { borderBottom: '1px solid #eee', padding: 8, verticalAlign: 'top' };
const tdStatus = (status) => ({
  ...td,
  color: status === 'ok' ? '#16a34a' : status === 'damaged' ? '#dc2626' : status === 'missing' ? '#ea580c' : '#111',
  fontWeight: 700,
});
const selectStyle = { padding: 8, borderRadius: 8, border: '1px solid #d4d4d8' };
