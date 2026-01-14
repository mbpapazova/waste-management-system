import { useEffect, useState } from 'react';
import {
  fetchViolations,
  createViolation,
  updateViolation,
  deleteViolation,
  fetchContainers,
  fetchSubscribers,
} from '../api';

const TYPE_LABELS = {
  overflow: 'Прелял',
  damage: 'Повреда',
  missing: 'Липсващ',
};

const STATUS_LABELS = {
  open: 'Отворено',
  in_review: 'В преглед',
  closed: 'Затворено',
};

const SEVERITY_LABELS = {
  low: 'Ниска',
  medium: 'Средна',
  high: 'Висока',
};

// Violations / Sanctions Page
export default function ViolationsPage() {
  const [items, setItems] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const size = 20;
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState('');

  const [status, setStatus] = useState('');
  const [severity, setSeverity] = useState('');
  const [type, setType] = useState('');
  const [containerId, setContainerId] = useState('');
  const [subscriberId, setSubscriberId] = useState('');

  const [containers, setContainers] = useState([]);
  const [subs, setSubs] = useState([]);

  const [form, setForm] = useState({
    container_id: '',
    subscriber_id: '',
    type: '',
    status: 'open',
    severity: 'medium',
    notes: '',
  });

  // Load violations with filters  
  async function load(p = 1) {
    try {
      setLoading(true);
      setErr('');
      const data = await fetchViolations({
        page: p,
        size,
        status,
        severity,
        type,
        container_id: containerId || undefined,
        subscriber_id: subscriberId || undefined,
      });
      setItems(data.items || []);
      setTotal(data.total || 0);
      setPage(data.page || p);
    } catch (e) {
      setErr(e.message || 'Грешка при зареждане');
    } finally {
      setLoading(false);
    }
  }

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => {
    load(1);
    fetchContainers({ size: 300 }).then(res => setContainers(res.items || [])).catch(() => {});
    fetchSubscribers({ size: 300 }).then(res => setSubs(res.items || [])).catch(() => {});
  }, []);

  const lastPage = Math.max(1, Math.ceil(total / size));

  // Create violation
  async function onCreate(e) {
    e.preventDefault();
    if (!form.type) {
      setErr('Въведи тип на нарушението');
      return;
    }
    try {
      await createViolation({
        ...form,
        container_id: form.container_id ? Number(form.container_id) : null,
        subscriber_id: form.subscriber_id ? Number(form.subscriber_id) : null,
      });
      setForm({ container_id: '', subscriber_id: '', type: '', status: 'open', severity: 'medium', notes: '' });
      await load(page);
    } catch (e) {
      setErr(e.message || 'Грешка при създаване');
    }
  }

  // Update violation status
  async function onStatusChange(id, newStatus) {
    try {
      await updateViolation(id, { status: newStatus });
      await load(page);
    } catch (e) {
      alert(e.message || 'Грешка при обновяване');
    }
  }

  // Delete violation
  async function onDelete(id) {
    if (!window.confirm('Сигурни ли сте, че искате да изтриете това нарушение?')) return;
    try {
      await deleteViolation(id);
      await load(page);
    } catch (e) {
      alert(e.message || 'Грешка при изтриване');
    }
  }

  return (
    <div style={{ padding: 16 }}>
      <h2>Нарушения / санкции</h2>
      {err && <div style={{ color: 'red', marginBottom: 8 }}>{err}</div>}

      {/* Filters */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 12 }}>
        <select value={status} onChange={e => setStatus(e.target.value)}>
          <option value="">Всички</option>
          <option value="open">Отворено</option>
          <option value="in_review">В преглед</option>
          <option value="closed">Затворено</option>
        </select>
        <select value={severity} onChange={e => setSeverity(e.target.value)}>
          <option value="">Всички</option>
          <option value="low">Ниска</option>
          <option value="medium">Средна</option>
          <option value="high">Висока</option>
        </select>
        <input
          placeholder="Тип (напр. прелял, повреда)"
          value={type}
          onChange={e => setType(e.target.value)}
        />
        <select value={containerId} onChange={e => setContainerId(e.target.value)}>
          <option value="">Всички контейнери</option>
          {containers.map(c => (
            <option key={c.id} value={c.id}>
              {c.code}
            </option>
          ))}
        </select>
        <select value={subscriberId} onChange={e => setSubscriberId(e.target.value)}>
          <option value="">Всички абонати</option>
          {subs.map(s => (
            <option key={s.id} value={s.id}>
              {s.name}
            </option>
          ))}
        </select>
        <button onClick={() => load(1)} disabled={loading}>
          Филтрирай
        </button>
        <button
          onClick={() => {
            setStatus('');
            setSeverity('');
            setType('');
            setContainerId('');
            setSubscriberId('');
            load(1);
          }}
        >
          Изчисти
        </button>
      </div>

      {/* Add violation */}
      <form
        onSubmit={onCreate}
        style={{
          border: '1px solid #e5e7eb',
          borderRadius: 8,
          padding: 12,
          marginBottom: 12,
          display: 'grid',
          gap: 8,
        }}
      >
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(180px,1fr))', gap: 8 }}>
          <input
            placeholder="Тип (напр. прелял, повреда)"
            value={form.type}
            onChange={e => setForm(f => ({ ...f, type: e.target.value }))}
            required
          />
          <select value={form.status} onChange={e => setForm(f => ({ ...f, status: e.target.value }))}>
            <option value="open">Отворено</option>
            <option value="in_review">В преглед</option>
            <option value="closed">Затворено</option>
          </select>
          <select value={form.severity} onChange={e => setForm(f => ({ ...f, severity: e.target.value }))}>
            <option value="low">Ниска</option>
            <option value="medium">Средна</option>
            <option value="high">Висока</option>
          </select>
          <select value={form.container_id} onChange={e => setForm(f => ({ ...f, container_id: e.target.value }))}>
            <option value="">Без контейнер</option>
            {containers.map(c => (
              <option key={c.id} value={c.id}>
                {c.code}
              </option>
            ))}
          </select>
          <select value={form.subscriber_id} onChange={e => setForm(f => ({ ...f, subscriber_id: e.target.value }))}>
            <option value="">Без абонат</option>
            {subs.map(s => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
        </div>
        <textarea
          placeholder="Бележки"
          value={form.notes}
          onChange={e => setForm(f => ({ ...f, notes: e.target.value }))}
        />
        <div>
          <button type="submit" disabled={loading}>
            + Добави
          </button>
        </div>
      </form>

      {/* Table */}
      <div style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr>
              <th style={th}>ID</th>
              <th style={th}>Контейнер</th>
              <th style={th}>Абонат</th>
              <th style={th}>Тип</th>
              <th style={th}>Статус</th>
              <th style={th}>Тежест</th>
              <th style={th}>Бележки</th>
              <th style={th}>Създадено</th>
              <th style={th}>Действия</th>
            </tr>
          </thead>
          <tbody>
            {items.map(v => (
              <tr key={v.id}>
                <td style={td}>{v.id}</td>
                <td style={td}>{v.container_code || v.container_id || '—'}</td>
                <td style={td}>{v.subscriber_name || v.subscriber_id || '—'}</td>
                <td style={td}>{TYPE_LABELS[v.type] || v.type || '—'}</td>
                <td style={td}>{STATUS_LABELS[v.status] || v.status || '—'}</td>
                <td style={td}>{SEVERITY_LABELS[v.severity] || v.severity || '—'}</td>
                <td style={td}>{v.notes}</td>
                <td style={td}>{v.created_at ? new Date(v.created_at).toLocaleString() : ''}</td>
                <td style={td}>
                  <select value={v.status} onChange={e => onStatusChange(v.id, e.target.value)}>
                    <option value="open">Отворено</option>
                    <option value="in_review">В преглед</option>
                    <option value="closed">Затворено</option>
                  </select>
                  <button onClick={() => onDelete(v.id)} style={{ marginLeft: 6 }}>
                    Изтрий
                  </button>
                </td>
              </tr>
            ))}
            {!items.length && !loading && (
              <tr>
                <td colSpan={9} style={td}>
                  Няма записи
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Paging */}
      <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginTop: 8 }}>
        <button onClick={() => load(Math.max(1, page - 1))} disabled={page <= 1}>
          Назад
        </button>
        <span>
          Стр. {page} / {lastPage} (общо {total})
        </span>
        <button onClick={() => load(Math.min(lastPage, page + 1))} disabled={page >= lastPage}>
          Напред
        </button>
      </div>
    </div>
  );
}

const th = { borderBottom: '1px solid #ddd', textAlign: 'left', padding: 8 };
const td = { borderBottom: '1px solid #eee', padding: 8 };
