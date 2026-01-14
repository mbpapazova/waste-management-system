import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { fetchSubscribers, createSubscriber, deleteSubscriber, fetchContainers, updateSubscriber } from '../api';

const types = [
  { value: '', label: 'Всички' },
  { value: 'household', label: 'Домакинство' },
  { value: 'business', label: 'Бизнес' },
];
const typeLabel = (v) => types.find(t => t.value === v)?.label || v;

// Subscribers Page Component
export default function SubscribersPage() {
  const [items, setItems] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const size = 20;
  const [q, setQ] = useState('');
  const [type, setType] = useState('');
  const [msg, setMsg] = useState('');
  const [loading, setLoading] = useState(false);
  const [containers, setContainers] = useState([]);
  const [containerFilter, setContainerFilter] = useState('');
  const [searchParams] = useSearchParams();

  const [form, setForm] = useState({
    type: 'household',
    name: '',
    contact_person: '',
    contact_phone: '',
    contact_email: '',
    contract_volume_liters: '',
    notes: '',
    address: { city: '', district: '', street: '', number: '' },
    container_id: '',
  });

  // Load subscribers with current filters
  async function load(p = 1, containerOverride) {
    try {
      setLoading(true);
      setMsg('');
      const res = await fetchSubscribers({
        page: p,
        size,
        q,
        type,
        container_id: (containerOverride !== undefined ? containerOverride : containerFilter) || undefined,
      });
      setItems(res.items || []);
      setTotal(res.total || 0);
      setPage(res.page || p);
    } catch (e) {
      setMsg(e.message || 'Грешка при зареждане на абонати' );
    } finally {
      setLoading(false);
    }
  }

  // Load on filters change
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => {
    const cid = searchParams.get('container_id');
    if (cid) {
      setContainerFilter(cid);
      load(1, cid);
    } else {
      load(1, '');
    }
  }, [searchParams]);

  useEffect(() => {
    fetchContainers({ size: 300 }).then(res => setContainers(res.items || [])).catch(()=>setContainers([]));
  }, []);

  const lastPage = Math.max(1, Math.ceil(total / size));

  // Handle create subscriber
  async function onCreate(e) {
    e.preventDefault();
    try {
      const payload = {
        ...form,
        contract_volume_liters: form.contract_volume_liters ? Number(form.contract_volume_liters) : null,
        container_id: form.container_id ? Number(form.container_id) : null,
      };
      await createSubscriber(payload);
      setForm({
        type: 'household',
        name: '',
        contact_person: '',
        contact_phone: '',
        contact_email: '',
        contract_volume_liters: '',
        notes: '',
        address: { city: '', district: '', street: '', number: '' },
        container_id: '',
      });
      await load(page);
    } catch (e) {
      setMsg(e.message || 'Грешка при създаване на абонат' );
    }
  }

  // Handle delete subscriber
  async function onDelete(id) {
    if (!window.confirm('Изтриване на абонат?')) return;
    try {
      await deleteSubscriber(id);
      await load(page);
    } catch (e) {
      alert(e.message || 'Грешка при изтриване на абонат' );
    }
  }

  // Handle change container assignment
  async function onChangeContainer(id, containerId) {
    try {
      await updateSubscriber(id, { container_id: containerId || null });
      await load(page);
    } catch (e) {
      alert(e.message || 'Грешка при промяна на контейнера' );
    }
  }

  const handleAddr = (field, val) => setForm(f => ({ ...f, address: { ...(f.address || {}), [field]: val } }));

  return (
    <div style={{ padding: 16 }}>
      <h2>Абонати</h2>
      {msg && <div style={{ color: 'red', marginBottom: 8 }}>{msg}</div>}

      {/* Filters */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 12, flexWrap: 'wrap' }}>
        <input placeholder="Търсене" value={q} onChange={e=>setQ(e.target.value)} />
        <select value={type} onChange={e=>setType(e.target.value)}>
          {types.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
        </select>
        <select value={containerFilter} onChange={e=>setContainerFilter(e.target.value)}>
          <option value="">Всички контейнери</option>
          {containers.map(c => <option key={c.id} value={c.id}>{c.code}</option>)}
        </select>
        <button onClick={()=>load(1)} disabled={loading}>Филтрирай</button>
        <button onClick={()=>{ setQ(''); setType(''); setContainerFilter(''); load(1, ''); }}>Изчисти</button>
        {loading && <span>Зареждане...</span>}
      </div>

      {/* Form for new subscriber */}
      <form onSubmit={onCreate} style={{ border:'1px solid #e5e7eb', borderRadius:8, padding:12, marginBottom:12, background:'#fff', display:'grid', gap:8 }}>
        <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(180px,1fr))', gap:8 }}>
          <select value={form.type} onChange={e=>setForm(f=>({ ...f, type:e.target.value }))}>
            <option value="household">Домакинство</option>
            <option value="business">Бизнес</option>
          </select>
          <input placeholder="Име / фирма" value={form.name} onChange={e=>setForm(f=>({ ...f, name:e.target.value }))} required />
          <input placeholder="Контакт лице" value={form.contact_person} onChange={e=>setForm(f=>({ ...f, contact_person:e.target.value }))} />
          <input placeholder="Телефон" value={form.contact_phone} onChange={e=>setForm(f=>({ ...f, contact_phone:e.target.value }))} />
          <input placeholder="Email" value={form.contact_email} onChange={e=>setForm(f=>({ ...f, contact_email:e.target.value }))} />
          <input placeholder="Договорен обем (L)" type="number" value={form.contract_volume_liters} onChange={e=>setForm(f=>({ ...f, contract_volume_liters:e.target.value }))} />
          <select value={form.container_id} onChange={e=>setForm(f=>({ ...f, container_id:e.target.value }))}>
            <option value="">Без контейнер</option>
            {containers.map(c => <option key={c.id} value={c.id}>{c.code} ({[c.street,c.number,c.district].filter(Boolean).join(', ')})</option>)}
          </select>
        </div>
        <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(180px,1fr))', gap:8 }}>
          <input placeholder="Град" value={form.address.city} onChange={e=>handleAddr('city', e.target.value)} />
          <input placeholder="Квартал" value={form.address.district} onChange={e=>handleAddr('district', e.target.value)} />
          <input placeholder="Улица" value={form.address.street} onChange={e=>handleAddr('street', e.target.value)} />
          <input placeholder="Номер" value={form.address.number} onChange={e=>handleAddr('number', e.target.value)} />
        </div>
        <textarea placeholder="Бележки" value={form.notes} onChange={e=>setForm(f=>({ ...f, notes:e.target.value }))} />
        <div>
          <button type="submit" disabled={loading}>+ Добави</button>
        </div>
      </form>

      {/* Table */}
      <div style={{ overflowX:'auto' }}>
        <table style={{ width:'100%', borderCollapse:'collapse' }}>
          <thead>
            <tr>
              <th style={th}>ID</th>
              <th style={th}>Тип</th>
              <th style={th}>Име</th>
              <th style={th}>Контакт</th>
              <th style={th}>Адрес</th>
              <th style={th}>Контейнер</th>
              <th style={th}>Обем (L)</th>
              <th style={th}>Действия</th>
            </tr>
          </thead>
          <tbody>
            {items.map(s => (
              <tr key={s.id}>
                <td style={td}>{s.id}</td>
                <td style={td}>{typeLabel(s.type)}</td>
                <td style={td}>{s.name}</td>
                <td style={td}>
                  {[s.contact_person, s.contact_phone, s.contact_email].filter(Boolean).join(' / ')}
                </td>
                <td style={td}>{[s.street, s.number, s.district].filter(Boolean).join(', ')}</td>
                <td style={td}>
                  <select
                    value={s.container_id || ''}
                    onChange={e=>onChangeContainer(s.id, e.target.value ? Number(e.target.value) : null)}
                  >
                    <option value="">Без контейнер</option>
                    {containers.map(c => (
                      <option key={c.id} value={c.id}>
                        {c.code} ({[c.street,c.number,c.district].filter(Boolean).join(', ')})
                      </option>
                    ))}
                  </select>
                </td>
                <td style={td}>{s.contract_volume_liters ?? '—'}</td>
                <td style={td}>
                  <button onClick={()=>onDelete(s.id)}>Изтрий</button>
                </td>
              </tr>
            ))}
            {!items.length && !loading && <tr><td colSpan={8} style={td}>Няма абонати</td></tr>}
          </tbody>
        </table>
      </div>

      {/* Paging */}
      <div style={{ display:'flex', gap:8, alignItems:'center', marginTop:8 }}>
        <button onClick={()=>load(Math.max(1, page-1))} disabled={page<=1}>Назад</button>
        <span>Стр. {page} / {lastPage} (общо {total})</span>
        <button onClick={()=>load(Math.min(lastPage, page+1))} disabled={page>=lastPage}>Напред</button>
      </div>
    </div>
  );
}

const th = { borderBottom:'1px solid #ddd', textAlign:'left', padding:8 };
const td = { borderBottom:'1px solid #eee', padding:8 };
