const express = require('express');
const router = express.Router();
const db = require('../db');

// List trucks
router.get('/', (req, res) => {
  db.query('SELECT * FROM trucks ORDER BY id DESC', [], (err, rows) => {
    if (err) return res.status(500).json({ error: 'Грешка при зареждане на камионите.' });
    res.json(rows);
  });
});

// Create truck
router.post('/', (req, res) => {
  const { name, plate, capacity_kg, status = 'active' } = req.body;
  if (!name || !plate) return res.status(400).json({ error: 'Липсват име или регистрационен номер.' });

  db.query(
    'INSERT INTO trucks (name, plate, capacity_kg, status) VALUES (?,?,?,?)',
    [name, plate, capacity_kg || null, status],
    (err, result) => {
      if (err) return res.status(400).json({ error: 'Грешка при създаване на камион.' });
      res.status(201).json({ id: result.insertId });
    }
  );
});

// Update truck
router.patch('/:id', (req, res) => {
  const id = Number(req.params.id);
  const { name, plate, capacity_kg, status } = req.body;
  const fields = [];
  const params = [];
  if (name !== undefined) { fields.push('name=?'); params.push(name); }
  if (plate !== undefined) { fields.push('plate=?'); params.push(plate); }
  if (capacity_kg !== undefined) { fields.push('capacity_kg=?'); params.push(capacity_kg); }
  if (status !== undefined) { fields.push('status=?'); params.push(status); }

  if (!fields.length) return res.json({ ok: true });
  params.push(id);

  db.query(`UPDATE trucks SET ${fields.join(', ')} WHERE id=?`, params, (err, result) => {
    if (err) return res.status(400).json({ error: 'Грешка при обновяване.' });
    if (result.affectedRows === 0) return res.status(404).json({ error: 'Не е намерено.' });
    res.json({ ok: true });
  });
});

// Delete truck
router.delete('/:id', (req, res) => {
  db.query('DELETE FROM trucks WHERE id=?', [req.params.id], (err, result) => {
    if (err) return res.status(400).json({ error: 'Грешка при изтриване.' });
    if (result.affectedRows === 0) return res.status(404).json({ error: 'Не е намерено.' });
    res.json({ ok: true });
  });
});

module.exports = router;
