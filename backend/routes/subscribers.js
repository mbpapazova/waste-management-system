const express = require('express');
const router = express.Router();
const db = require('../db');

// List subscribers with filters
router.get('/', (req, res) => {
  const { q = '', type = '', page = 1, size = 20, container_id } = req.query;
  const offset = (Number(page) - 1) * Number(size);
  const params = [];
  let where = 'WHERE 1=1';
  if (type) { where += ' AND s.type = ?'; params.push(type); }
  if (container_id) { where += ' AND s.container_id = ?'; params.push(container_id); }
  if (q) {
    where += ' AND (s.name LIKE ? OR s.contact_person LIKE ? OR a.street LIKE ? OR a.district LIKE ?)';
    params.push(`%${q}%`, `%${q}%`, `%${q}%`, `%${q}%`);
  }

  const sqlList = `
    SELECT s.*, a.city, a.district, a.street, a.number, c.code AS container_code
    FROM subscribers s
    LEFT JOIN addresses a ON a.id = s.address_id
    LEFT JOIN containers c ON c.id = s.container_id
    ${where}
    ORDER BY s.id DESC
    LIMIT ? OFFSET ?
  `;
  const sqlCount = `
    SELECT COUNT(*) AS total
    FROM subscribers s
    LEFT JOIN addresses a ON a.id = s.address_id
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

// Get single subscriber
router.get('/:id', (req, res) => {
  const id = Number(req.params.id);
  db.query(`
    SELECT s.*, a.city, a.district, a.street, a.number, c.code AS container_code
    FROM subscribers s
    LEFT JOIN addresses a ON a.id = s.address_id
    LEFT JOIN containers c ON c.id = s.container_id
    WHERE s.id = ?
  `, [id], (err, rows) => {
    if (err) return res.status(500).json({ error: 'Грешка при зареждане на абонат.' });
    if (!rows.length) return res.status(404).json({ error: 'Не е намерено.' });
    res.json(rows[0]);
  });
});

// Create subscriber
router.post('/', (req, res) => {
  const {
    type, name, contact_person, contact_phone, contact_email,
    contract_volume_liters, notes, address = {}, container_id
  } = req.body;

  if (!type || !name) return res.status(400).json({ error: 'Липсват тип или име.' });
  if (!['household', 'business'].includes(type)) return res.status(400).json({ error: 'Невалиден тип.' });

  db.query(
    'INSERT INTO addresses (city,district,street,number,lat,lon) VALUES (?,?,?,?,?,?)',
    [address.city || '', address.district || '', address.street || '', address.number || '', address.lat || null, address.lon || null],
    (err, addrResult) => {
      if (err) return res.status(400).json({ error: 'Грешка при запис на адрес.' });

      db.query(
        `INSERT INTO subscribers (type, name, contact_person, contact_phone, contact_email, address_id, container_id, contract_volume_liters, notes)
         VALUES (?,?,?,?,?,?,?,?,?)`,
        [type, name, contact_person || null, contact_phone || null, contact_email || null, addrResult.insertId, container_id || null, contract_volume_liters || null, notes || null],
        (err2, insResult) => {
          if (err2) return res.status(400).json({ error: 'Грешка при създаване.' });
          res.status(201).json({ id: insResult.insertId });
        }
      );
    }
  );
});

// Update subscriber
router.patch('/:id', (req, res) => {
  const id = Number(req.params.id);
  const {
    type, name, contact_person, contact_phone, contact_email,
    contract_volume_liters, notes, address, container_id
  } = req.body;

  if (type && !['household', 'business'].includes(type)) return res.status(400).json({ error: 'Невалиден тип.' });

  db.query('SELECT address_id FROM subscribers WHERE id=?', [id], (err, rows) => {
    if (err) return res.status(500).json({ error: 'Грешка при справка.' });
    if (!rows.length) return res.status(404).json({ error: 'Не е намерено.' });
    const addressId = rows[0].address_id;

    const applySubscriberUpdate = () => {
      const fields = [];
      const params = [];
      if (type !== undefined) { fields.push('type=?'); params.push(type); }
      if (name !== undefined) { fields.push('name=?'); params.push(name); }
      if (contact_person !== undefined) { fields.push('contact_person=?'); params.push(contact_person); }
      if (contact_phone !== undefined) { fields.push('contact_phone=?'); params.push(contact_phone); }
      if (contact_email !== undefined) { fields.push('contact_email=?'); params.push(contact_email); }
      if (contract_volume_liters !== undefined) { fields.push('contract_volume_liters=?'); params.push(contract_volume_liters); }
      if (container_id !== undefined) { fields.push('container_id=?'); params.push(container_id || null); }
      if (notes !== undefined) { fields.push('notes=?'); params.push(notes); }

      if (!fields.length) return res.json({ ok: true });
      params.push(id);
      db.query(`UPDATE subscribers SET ${fields.join(', ')} WHERE id=?`, params, (updErr) => {
      if (updErr) return res.status(400).json({ error: 'Грешка при обновяване.' });
        res.json({ ok: true });
      });
    };

    // If address is provided in payload, update it, otherwise leave as it is
    if (address !== undefined) {
      db.query(
        'UPDATE addresses SET city=?, district=?, street=?, number=?, lat=?, lon=? WHERE id=?',
        [address.city || '', address.district || '', address.street || '', address.number || '', address.lat ?? null, address.lon ?? null, addressId],
        (addrErr) => {
          if (addrErr) return res.status(400).json({ error: 'Грешка при обновяване на адрес.' });
          applySubscriberUpdate();
        }
      );
    } else {
      applySubscriberUpdate();
    }
  });
});

// Delete subscriber
router.delete('/:id', (req, res) => {
  db.query('DELETE FROM subscribers WHERE id=?', [req.params.id], (err, result) => {
    if (err) return res.status(400).json({ error: 'Грешка при изтриване.' });
    if (result.affectedRows === 0) return res.status(404).json({ error: 'Не е намерено.' });
    res.json({ ok: true });
  });
});

module.exports = router;
