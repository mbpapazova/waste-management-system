import React, { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import EventSelector from './EventSelector';
import { fetchEvents, fetchSubscribers } from '../api';

const statusColor = {
  ok: '#16a34a',        
  damaged: '#dc2626',  
  missing: '#f5a524',   
};

const statusLabel = {
  ok: 'В норма',
  damaged: 'Повреден',
  missing: 'Липсващ',
};

const eventLabel = {
  emptied: 'Почистен',
  fill_update: 'Запълване',
  maintenance: 'Поддръжка',
  moved: 'Преместен',
};

const typeLabel = {
  mixed: 'Смесени',
  paper: 'Хартия',
  plastic: 'Пластмаса',
  glass: 'Стъкло',
  bio: 'Био',
};

// Create a custom icon based on container status
const iconForStatus = (status) =>
  L.divIcon({
    className: 'status-marker',
    html: `<div style="
      width: 24px;
      height: 24px;
      border-radius: 50%;
      background:${statusColor[status] || '#4b5563'};
      border:2px solid #fff;
      box-shadow:0 0 6px rgba(0,0,0,0.25);
    "></div>`,
    iconSize: [24, 24],
    iconAnchor: [12, 12],
  });

// Popup content component
function PopupContent({ container }) {
  const [events, setEvents] = useState([]);
  const [subsCount, setSubsCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [loadingSubs, setLoadingSubs] = useState(false);

  useEffect(() => {
    loadEvents();
    loadSubs();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [container.id]);

// Load recent events
  async function loadEvents() {
    try {
      setLoading(true);
      const res = await fetchEvents({ container_id: container.id, size: 3 });
      setEvents(res.items || []);
    } catch {
      setEvents([]);
    } finally {
      setLoading(false);
    }
  }

  // Load subscribers count
  async function loadSubs() {
    try {
      setLoadingSubs(true);
      const res = await fetchSubscribers({ container_id: container.id, size: 100 });
      setSubsCount(res.total ?? res.items?.length ?? (Array.isArray(res) ? res.length : 0));
    } catch {
      setSubsCount(0);
    } finally {
      setLoadingSubs(false);
    }
  }

  const address = [container.street, container.number, container.district].filter(Boolean).join(', ');

  return (
    <div style={{ minWidth: 220 }}>
      <div style={{ fontWeight: 700 }}>{container.code}</div>
      <div>
        {typeLabel[container.type] || container.type || ''} • {container.capacity_liters}L
      </div>
      <div>Текущо запълване: {container.fill_level != null ? `${container.fill_level}%` : '—'}</div>
      <div>{address}</div>
      <div style={{ color: statusColor[container.status] || '#111', fontWeight: 600 }}>
        {statusLabel[container.status] || container.status || '—'}
      </div>

      <div style={{ marginTop: 6 }}>
        <div style={{ fontWeight: 600 }}>Абонати:</div>
        {loadingSubs ? 'Зарежда...' : `${subsCount} бр.`}
        <div>
          <a href={`/subscribers?container_id=${container.id}`} style={{ fontSize: 12 }}>Виж абонати</a>
        </div>
      </div>

      <div style={{ marginTop: 8 }}>
        <div style={{ fontWeight: 600 }}>Последни събития</div>
        {loading && <div>Зарежда...</div>}
        {!loading && !events.length && <div>Няма събития.</div>}
        <ul style={{ paddingLeft: 16, margin: '4px 0' }}>
          {events.map(ev => (
            <li key={ev.id}>
              {eventLabel[ev.event_type] || ev.event_type}
              {ev.value != null ? ` (${ev.value}${['emptied', 'fill_update'].includes(ev.event_type) ? '%' : ''})` : ''}
              {' '}@ {new Date(ev.created_at).toLocaleString()}
            </li>
          ))}
        </ul>
        <a href={`/events?container_id=${container.id}`} style={{ fontSize: 12 }}>Виж събития</a>
      </div>

      <div style={{ marginTop: 8 }}>
        <EventSelector containerId={container.id} onDone={() => { loadEvents(); }} />
      </div>
    </div>
  );
}

// Main map component
export default function ContainersMap({ items }) {
  const center = [42.6977, 23.3219]; // Centered on Sofia, Bulgaria
  const points = (items || []).filter(i => i.lat && i.lon);

  return (
    <MapContainer center={center} zoom={12} style={{ height: 500, width: '100%' }}>
      <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
      {points.map(c => (
        <Marker key={c.id} position={[c.lat, c.lon]} icon={iconForStatus(c.status)}>
          <Popup>
            <PopupContent container={c} />
          </Popup>
        </Marker>
      ))}
    </MapContainer>
  );
}
