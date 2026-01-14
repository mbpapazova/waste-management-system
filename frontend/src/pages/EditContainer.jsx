import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { fetchContainer, updateContainer } from '../api';

const STATUS_OPTIONS = [
  { value: 'ok', label: 'Нормален' },
  { value: 'damaged', label: 'Повреден' },
  { value: 'missing', label: 'Липсва' },
  { value: 'maintenance', label: 'Поддръжка' },
];

const TYPE_OPTIONS = [
  { value: 'mixed', label: 'Смесени' },
  { value: 'paper', label: 'Хартия' },
  { value: 'plastic', label: 'Пластмаса' },
  { value: 'glass', label: 'Стъкло' },
  { value: 'bio', label: 'Био' },
];

// Page for editing a specific container
export default function EditContainer() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [form, setForm] = useState(null);
  const [msg, setMsg] = useState('');
  const [loading, setLoading] = useState(false);

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => {
    load();
  }, [id]);

  // Load container data
  async function load() {
    try {
      setLoading(true);
      const data = await fetchContainer(id);
      setForm({
        code: data.code || '',
        type: data.type || 'mixed',
        capacity_liters: data.capacity_liters || 1100,
        status: data.status || 'ok',
        address: {
          city: data.city || '',
          district: data.district || '',
          street: data.street || '',
          number: data.number || '',
          lat: data.lat ?? '',
          lon: data.lon ?? '',
        },
      });
    } catch (e) {
      setMsg(e.message || 'Неуспешно зареждане на контейнера');
    } finally {
      setLoading(false);
    }
  }

  // Update form field
  function updateField(field, value) {
    setForm(prev => ({ ...prev, [field]: value }));
  }

  // Update address field
  function updateAddress(field, value) {
    setForm(prev => ({ ...prev, address: { ...(prev?.address || {}), [field]: value } }));
  }

  // Handle form submission
  async function handleSubmit(e) {
    e.preventDefault();
    if (!form) return;
    setMsg('');
    setLoading(true);
    try {
      await updateContainer(id, {
        code: form.code,
        type: form.type,
        capacity_liters: Number(form.capacity_liters),
        status: form.status,
        address: {
          city: form.address.city,
          district: form.address.district,
          street: form.address.street,
          number: form.address.number,
          lat: form.address.lat === '' ? null : Number(form.address.lat),
          lon: form.address.lon === '' ? null : Number(form.address.lon),
        },
      });
      setMsg('Записано.');
      setTimeout(() => navigate('/containers'), 800);
    } catch (err) {
      setMsg('Грешка: ' + (err.message || 'Неуспешно обновяване'));
    } finally {
      setLoading(false);
    }
  }

  if (!form) return <div style={{ padding: 16 }}>{loading ? 'Зареждане...' : msg || 'Няма контейнер.'}</div>;

  return (
    <div style={{ padding: 16, maxWidth: 720, margin: '0 auto' }}>
      <h2>Редакция на контейнер</h2>
      <form onSubmit={handleSubmit} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(240px,1fr))', gap: 12 }}>
        <label style={fieldStyle}>
          <span>Код</span>
          <input value={form.code} onChange={e => updateField('code', e.target.value)} required />
        </label>

        <label style={fieldStyle}>
          <span>Тип</span>
          <select value={form.type} onChange={e => updateField('type', e.target.value)}>
            {TYPE_OPTIONS.map(opt => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
          </select>
        </label>

        <label style={fieldStyle}>
          <span>Капацитет (L)</span>
          <input type="number" min="60" step="10" value={form.capacity_liters} onChange={e => updateField('capacity_liters', e.target.value)} />
        </label>

        <label style={fieldStyle}>
          <span>Статус</span>
          <select value={form.status} onChange={e => updateField('status', e.target.value)}>
            {STATUS_OPTIONS.map(opt => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
          </select>
        </label>

        <label style={fieldStyle}>
          <span>Град</span>
          <input value={form.address.city} onChange={e => updateAddress('city', e.target.value)} required />
        </label>

        <label style={fieldStyle}>
          <span>Квартал</span>
          <input value={form.address.district} onChange={e => updateAddress('district', e.target.value)} />
        </label>

        <label style={fieldStyle}>
          <span>Улица</span>
          <input value={form.address.street} onChange={e => updateAddress('street', e.target.value)} />
        </label>

        <label style={fieldStyle}>
          <span>Номер</span>
          <input value={form.address.number} onChange={e => updateAddress('number', e.target.value)} />
        </label>

        <label style={fieldStyle}>
          <span>Latitude</span>
          <input type="number" step="0.000001" value={form.address.lat} onChange={e => updateAddress('lat', e.target.value)} />
        </label>

        <label style={fieldStyle}>
          <span>Longitude</span>
          <input type="number" step="0.000001" value={form.address.lon} onChange={e => updateAddress('lon', e.target.value)} />
        </label>

        <div style={{ gridColumn: '1 / -1', display: 'flex', gap: 8, alignItems: 'center' }}>
          <button type="submit" disabled={loading}>Запази</button>
          <button type="button" onClick={() => navigate('/containers')}>Назад</button>
          {msg && <span>{msg}</span>}
        </div>
      </form>
    </div>
  );
}

const fieldStyle = { display: 'flex', flexDirection: 'column', gap: 6 };
