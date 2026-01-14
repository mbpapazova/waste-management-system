import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { createContainer } from '../api';

const STATUS_OPTIONS = [
  { value: 'ok', label: 'Нормален' },
  { value: 'damaged', label: 'Повреден' },
  { value: 'missing', label: 'Липсва' },
];

const TYPE_OPTIONS = [
  { value: 'mixed', label: 'Смесени' },
  { value: 'paper', label: 'Хартия' },
  { value: 'plastic', label: 'Пластмаса' },
  { value: 'glass', label: 'Стъкло' },
  { value: 'bio', label: 'Био' },
];

// Component for adding a new container
export default function AddContainer() {
  const [code, setCode] = useState('');
  const [type, setType] = useState('mixed');
  const [capacity, setCapacity] = useState(1100);
  const [status, setStatus] = useState('ok');
  const [city, setCity] = useState('София');
  const [district, setDistrict] = useState('');
  const [street, setStreet] = useState('');
  const [number, setNumber] = useState('');
  const [lat, setLat] = useState('');
  const [lon, setLon] = useState('');
  const [msg, setMsg] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  // Handle form submission
  async function handleSubmit(e) {
    e.preventDefault();
    setMsg('');
    setLoading(true);
    try {
      const payload = {
        code,
        type,
        capacity_liters: Number(capacity),
        status,
        address: {
          city,
          district,
          street,
          number,
          lat: lat === '' ? null : Number(lat),
          lon: lon === '' ? null : Number(lon),
        },
      };

      await createContainer(payload);

      setMsg('Контейнерът е добавен.');
      setTimeout(() => navigate('/containers'), 800);
    } catch (err) {
      setMsg('Грешка: ' + (err.message || 'Неуспешно записване'));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={{ padding: 16, maxWidth: 720, margin: '0 auto' }}>
      <h2>Добавяне на контейнер</h2>
      <form onSubmit={handleSubmit} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(240px,1fr))', gap: 12 }}>
        <label style={fieldStyle}>
          <span>Код</span>
          <input value={code} onChange={e => setCode(e.target.value)} required />
        </label>

        <label style={fieldStyle}>
          <span>Тип</span>
          <select value={type} onChange={e => setType(e.target.value)}>
            {TYPE_OPTIONS.map(opt => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
          </select>
        </label>

        <label style={fieldStyle}>
          <span>Капацитет (L)</span>
          <input type="number" min="60" step="10" value={capacity} onChange={e => setCapacity(e.target.value)} />
        </label>

        <label style={fieldStyle}>
          <span>Статус</span>
          <select value={status} onChange={e => setStatus(e.target.value)}>
            {STATUS_OPTIONS.map(opt => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
          </select>
        </label>

        <label style={fieldStyle}>
          <span>Град</span>
          <input value={city} onChange={e => setCity(e.target.value)} required />
        </label>

        <label style={fieldStyle}>
          <span>Квартал</span>
          <input value={district} onChange={e => setDistrict(e.target.value)} />
        </label>

        <label style={fieldStyle}>
          <span>Улица</span>
          <input value={street} onChange={e => setStreet(e.target.value)} />
        </label>

        <label style={fieldStyle}>
          <span>Номер</span>
          <input value={number} onChange={e => setNumber(e.target.value)} />
        </label>

        <label style={fieldStyle}>
          <span>Latitude</span>
          <input type="number" step="0.000001" value={lat} onChange={e => setLat(e.target.value)} />
        </label>

        <label style={fieldStyle}>
          <span>Longitude</span>
          <input type="number" step="0.000001" value={lon} onChange={e => setLon(e.target.value)} />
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

