const express = require('express');
const router = express.Router();
const db = require('../db');

// List violations with filters
router.get('/', (req, res) => {
  const { status = '', severity = '', type = '', container_id, subscriber_id, page = 1, size = 20 } = req.query;
  const offset = (Number(page) - 1) * Number(size);
  const params = [];
  let where = 'WHERE 1=1';
  if (status) { where += ' AND v.status = ?'; params.push(status); }
  if (severity) { where += ' AND v.severity = ?'; params.push(severity); }
  if (type) { where += ' AND v.type LIKE ?'; params.push(`%${type}%`); }
  if (container_id) { where += ' AND v.container_id = ?'; params.push(container_id); }
  if (subscriber_id) { where += ' AND v.subscriber_id = ?'; params.push(subscriber_id); }

  const sqlList = `
    SELECT v.*, c.code AS container_code, s.name AS subscriber_name
    FROM violations v
    LEFT JOIN containers c ON c.id = v.container_id
    LEFT JOIN subscribers s ON s.id = v.subscriber_id
    ${where}
    ORDER BY v.created_at DESC
    LIMIT ? OFFSET ?
  `;
  const sqlCount = `
    SELECT COUNT(*) AS total
    FROM violations v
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

// Create violation
router.post('/', (req, res) => {
  const { container_id, subscriber_id, type, status = 'open', severity = 'medium', notes } = req.body;
  if (!type) return res.status(400).json({ error: 'Типът е задължителен' });
  db.query(
    `INSERT INTO violations (container_id, subscriber_id, type, status, severity, notes)
     VALUES (?,?,?,?,?,?)`,
    [container_id || null, subscriber_id || null, type, status, severity, notes || null],
    (err, result) => {
      if (err) return res.status(400).json({ error: 'Грешка при създаване' });
      res.status(201).json({ id: result.insertId });
    }
  );
});

// Update violation (status/severity/notes/resolve)
router.patch('/:id', (req, res) => {
  const id = Number(req.params.id);
  const { status, severity, notes, resolved_at } = req.body;
  const fields = [];
  const params = [];
  if (status !== undefined) { fields.push('status=?'); params.push(status); }
  if (severity !== undefined) { fields.push('severity=?'); params.push(severity); }
  if (notes !== undefined) { fields.push('notes=?'); params.push(notes); }
  if (resolved_at !== undefined) { fields.push('resolved_at=?'); params.push(resolved_at); }
  if (!fields.length) return res.json({ ok: true });
  params.push(id);
  db.query(`UPDATE violations SET ${fields.join(', ')} WHERE id=?`, params, (err, result) => {
    if (err) return res.status(400).json({ error: 'Грешка при обновяване' });
    if (result.affectedRows === 0) return res.status(404).json({ error: 'Не е намерено' });
    res.json({ ok: true });
  });
});

// Delete
router.delete('/:id', (req, res) => {
  db.query('DELETE FROM violations WHERE id=?', [req.params.id], (err, result) => {
    if (err) return res.status(400).json({ error: 'Грешка при изтриване' });
    if (result.affectedRows === 0) return res.status(404).json({ error: 'Не е намерено' });
    res.json({ ok: true });
  });
});

module.exports = router;
