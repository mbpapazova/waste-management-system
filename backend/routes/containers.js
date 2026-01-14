const express = require('express');
const router = express.Router();
const db = require('../db');

// Allowed statuses for containers
const ALLOWED_STATUSES = ['ok', 'damaged', 'missing'];

// GET /api/containers  (list with filters + paging)
router.get('/', (req, res) => {
  const { q, type, status, page = 1, size = 20 } = req.query;
  const offset = (Number(page) - 1) * Number(size);

  const params = [];
  let where = 'WHERE 1=1';

  if (type) { where += ' AND c.type = ?'; params.push(type); }
  if (status) { where += ' AND c.status = ?'; params.push(status); }
  if (q) {
    where += ' AND (c.code LIKE ? OR a.street LIKE ? OR a.district LIKE ?)';
    params.push(`%${q}%`, `%${q}%`, `%${q}%`);
  }

  const sqlList = `
    SELECT c.*, a.city, a.district, a.street, a.number, a.lat, a.lon, COALESCE(sc.subscriber_count,0) AS subscriber_count
    FROM containers c
    LEFT JOIN addresses a ON a.id = c.address_id
    LEFT JOIN (
      SELECT container_id, COUNT(*) AS subscriber_count
      FROM subscribers
      GROUP BY container_id
    ) sc ON sc.container_id = c.id
    ${where}
    ORDER BY c.id DESC
    LIMIT ? OFFSET ?
  `;
  const sqlCount = `
    SELECT COUNT(*) AS total
    FROM containers c
    LEFT JOIN addresses a ON a.id = c.address_id
    ${where}
  `;

  db.query(sqlCount, params, (err, countRows) => {
    if (err) return res.status(500).json({ error: 'Грешка при броене.' });

    db.query(sqlList, [...params, Number(size), offset], (err2, rows) => {
      if (err2) return res.status(500).json({ error: 'Грешка при зареждане.' });
      res.json({ items: rows, total: countRows[0].total, page: Number(page), size: Number(size) });
    });
  });
});

// PATCH /api/containers/:id/status
router.patch('/:id/status', (req, res) => {
  const id = Number(req.params.id);
  const { status } = req.body; // ok | damaged | missing | maintenance
  if (!ALLOWED_STATUSES.includes(status)) {
    return res.status(400).json({ error: 'Невалиден статус.', detail: `Получен: ${status}` });
  }

  db.query('UPDATE containers SET status=? WHERE id=?', [status, id], (err) => {
    if (err) return res.status(400).json({ error: 'Грешка при обновяване на статуса.', detail: err.sqlMessage });
    db.query('INSERT INTO container_status_history (container_id, status) VALUES (?,?)', [id, status], () => {});
    res.json({ ok: true });
  });
});

// GET /api/containers/:id - single container with address (+ subscribers)
router.get('/:id', (req, res) => {
  const id = Number(req.params.id);
  if (!id) return res.status(400).json({ error: 'Невалиден идентификатор.' });

  const sql = `
    SELECT c.*, a.city, a.district, a.street, a.number, a.lat, a.lon
    FROM containers c
    LEFT JOIN addresses a ON a.id = c.address_id
    WHERE c.id = ?
  `;

  db.query(sql, [id], (err, rows) => {
    if (err) return res.status(500).json({ error: 'Грешка при зареждане на контейнера.' });
    if (!rows.length) return res.status(404).json({ error: 'Не е намерено.' });
    const container = rows[0];
    db.query(
      'SELECT id, name, type, contact_person, contact_phone FROM subscribers WHERE container_id = ? ORDER BY id DESC',
      [id],
      (err2, subs) => {
        if (err2) return res.status(500).json({ error: 'Грешка при зареждане на абонатите.' });
        res.json({ ...container, subscribers: subs });
      }
    );
  });
});

// GET /api/containers/:id/subscribers
router.get('/:id/subscribers', (req, res) => {
  const id = Number(req.params.id);
  db.query(
    'SELECT id, name, type, contact_person, contact_phone FROM subscribers WHERE container_id = ? ORDER BY id DESC',
    [id],
    (err, rows) => {
      if (err) return res.status(500).json({ error: 'Грешка при зареждане на абонатите.' });
      res.json(rows);
    }
  );
});

// POST /api/containers  (create container + address)
router.post('/', (req, res) => {
  const { code, type, capacity_liters, status = 'ok', fill_level = 0, address = {} } = req.body;

  if (!code || !type || !capacity_liters) {
    return res.status(400).json({ error: 'Липсват задължителни полета.' });
  }
  if (status && !ALLOWED_STATUSES.includes(status)) {
    return res.status(400).json({ error: 'Невалиден статус.' });
  }
  const normalizedFill = fill_level == null || Number.isNaN(Number(fill_level))
    ? 0
    : Math.max(0, Math.min(100, Number(fill_level)));

  db.query(
    'INSERT INTO addresses (city,district,street,number,lat,lon) VALUES (?,?,?,?,?,?)',
    [address.city || '', address.district || '', address.street || '', address.number || '', address.lat || null, address.lon || null],
    (err, addrResult) => {
      if (err) return res.status(400).json({ error: 'Грешка при запис на адрес.' });

      db.query(
        'INSERT INTO containers (code,type,capacity_liters,address_id,status,fill_level) VALUES (?,?,?,?,?,?)',
        [code, type, capacity_liters, addrResult.insertId, status, normalizedFill],
        (err2, contResult) => {
          if (err2) return res.status(400).json({ error: 'Грешка при създаване на контейнер.' });
          res.status(201).json({ id: contResult.insertId });
        }
      );
    }
  );
});

// PATCH /api/containers/:id - update container and its address
router.patch('/:id', (req, res) => {
  const id = Number(req.params.id);
  if (!id) return res.status(400).json({ error: 'Невалиден идентификатор.' });

  const { code, type, capacity_liters, status, fill_level, address = {} } = req.body;

  if (status && !ALLOWED_STATUSES.includes(status)) {
    return res.status(400).json({ error: 'Невалиден статус.', detail: `Разрешени: ${ALLOWED_STATUSES.join(', ')}` });
  }

  // fetch container to get address_id
  db.query('SELECT address_id FROM containers WHERE id=?', [id], (err, rows) => {
    if (err) return res.status(500).json({ error: 'Грешка при справка.' });
    if (!rows.length) return res.status(404).json({ error: 'Не е намерено.' });
    const addressId = rows[0].address_id;

    // update address first
    db.query(
      'UPDATE addresses SET city=?, district=?, street=?, number=?, lat=?, lon=? WHERE id=?',
      [address.city || '', address.district || '', address.street || '', address.number || '', address.lat ?? null, address.lon ?? null, addressId],
      (addrErr) => {
        if (addrErr) return res.status(400).json({ error: 'Грешка при обновяване на адрес.' });

        const fields = [];
        const params = [];
        if (code !== undefined) { fields.push('code=?'); params.push(code); }
        if (type !== undefined) { fields.push('type=?'); params.push(type); }
        if (capacity_liters !== undefined) { fields.push('capacity_liters=?'); params.push(capacity_liters); }
        if (status !== undefined) { fields.push('status=?'); params.push(status); }
        if (fill_level !== undefined) {
          const normalized = Math.max(0, Math.min(100, Number(fill_level)));
          fields.push('fill_level=?'); params.push(normalized);
        }

        if (!fields.length) return res.json({ ok: true });

        params.push(id);
        db.query(`UPDATE containers SET ${fields.join(', ')} WHERE id=?`, params, (contErr) => {
          if (contErr) return res.status(400).json({ error: 'Грешка при обновяване на контейнер.' });
          res.json({ ok: true });
        });
      }
    );
  });
});

// DELETE /api/containers/:id
router.delete('/:id', (req, res) => {
  const id = Number(req.params.id);
  if (!id) return res.status(400).json({ error: 'Невалиден идентификатор.' });

  db.query('DELETE FROM containers WHERE id=?', [id], (err, result) => {
    if (err) return res.status(400).json({ error: 'Грешка при изтриване.' });
    if (result.affectedRows === 0) return res.status(404).json({ error: 'Не е намерено.' });
    res.json({ ok: true });
  });
});

// POST /api/containers/:id/events  (add event)
router.post('/:id/events', (req, res) => {
  const { event_type, value, notes, created_by } = req.body;

  // validate percentages for fill-related events
  if (event_type === 'fill_update') {
    if (value == null || isNaN(value) || value < 0 || value > 100) {
      return res.status(400).json({ error: 'Стойността трябва да е между 0 и 100.' });
    }
  }

  db.query(
    'INSERT INTO container_events (container_id, event_type, value, notes, created_by) VALUES (?,?,?,?,?)',
    [req.params.id, event_type, event_type === 'emptied' ? null : (value ?? null), notes ?? null, created_by ?? null],
    (err) => {
      if (err) return res.status(400).json({ error: 'Грешка при запис на събитие.' });
      // Update live fill level
      if (event_type === 'fill_update') {
        const normalized = Math.max(0, Math.min(100, Number(value)));
        db.query('UPDATE containers SET fill_level=? WHERE id=?', [normalized, req.params.id], () => {});
      }
      if (event_type === 'emptied') {
        db.query('UPDATE containers SET fill_level=? WHERE id=?', [0, req.params.id], () => {});
      }
      res.status(201).json({ ok: true });
    }
  );
});

module.exports = router;
