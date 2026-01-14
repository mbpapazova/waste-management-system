const express = require('express');
const router = express.Router();
const db = require('../db');

// GET /api/events (list with filters + paging)
router.get('/', (req, res) => {
  const { type = '', q = '', page = 1, size = 20, container_id } = req.query;
  const offset = (Number(page) - 1) * Number(size);

  let where = 'WHERE 1=1';
  const params = [];

  if (type) {
    where += ' AND e.event_type = ?';
    params.push(type);
  }
  if (container_id) {
    where += ' AND e.container_id = ?';
    params.push(container_id);
  }
  if (q) {
    where += ' AND (e.notes LIKE ? OR c.code LIKE ?)';
    params.push(`%${q}%`, `%${q}%`);
  }

  const sqlList = `
    SELECT e.*, c.code AS container_code
    FROM container_events e
    LEFT JOIN containers c ON c.id = e.container_id
    ${where}
    ORDER BY e.created_at DESC
    LIMIT ? OFFSET ?
  `;
  const sqlCount = `
    SELECT COUNT(*) AS total
    FROM container_events e
    LEFT JOIN containers c ON c.id = e.container_id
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

// DELETE /api/events/:id (delete event)
router.delete('/:id', (req, res) => {
  db.query('DELETE FROM container_events WHERE id=?', [req.params.id], (err, result) => {
    if (err) return res.status(400).json({ error: 'Грешка при изтриване.' });
    if (result.affectedRows === 0) return res.status(404).json({ error: 'Не е намерено.' });
    res.json({ ok: true });
  });
});

module.exports = router;
