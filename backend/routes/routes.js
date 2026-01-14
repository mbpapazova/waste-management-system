const express = require('express');
const router = express.Router();
const db = require('../db');

// List routes with basic info
router.get('/', (req, res) => {
  const { date, truck_id } = req.query;
  let where = 'WHERE 1=1';
  const params = [];
  if (date) { where += ' AND r.route_date = ?'; params.push(date); }
  if (truck_id) { where += ' AND r.truck_id = ?'; params.push(truck_id); }

  const sql = `
    SELECT r.*, t.name AS truck_name, t.plate AS truck_plate, COALESCE(sc.stops_count,0) AS stops_count
    FROM routes r
    LEFT JOIN trucks t ON t.id = r.truck_id
    LEFT JOIN (
      SELECT route_id, COUNT(*) AS stops_count
      FROM route_stops
      GROUP BY route_id
    ) sc ON sc.route_id = r.id
    ${where}
    ORDER BY r.route_date DESC, r.id DESC
  `;

  db.query(sql, params, (err, rows) => {
    if (err) return res.status(500).json({ error: 'Грешка при зареждане на маршрутите.' });
    res.json(rows);
  });
});

// Get single route with stops
router.get('/:id', (req, res) => {
  const id = Number(req.params.id);
  if (!id) return res.status(400).json({ error: 'Невалиден идентификатор.' });

  const sqlRoute = `
    SELECT r.*, t.name AS truck_name, t.plate AS truck_plate
    FROM routes r
    LEFT JOIN trucks t ON t.id = r.truck_id
    WHERE r.id = ?
  `;
  const sqlStops = `
    SELECT rs.*, c.code AS container_code
    FROM route_stops rs
    LEFT JOIN containers c ON c.id = rs.container_id
    WHERE rs.route_id = ?
    ORDER BY rs.sequence ASC
  `;

  db.query(sqlRoute, [id], (err, routeRows) => {
    if (err) return res.status(500).json({ error: 'Грешка при зареждане на маршрута.' });
    if (!routeRows.length) return res.status(404).json({ error: 'Не е намерено.' });
    const route = routeRows[0];
    db.query(sqlStops, [id], (err2, stopRows) => {
      if (err2) return res.status(500).json({ error: 'Грешка при зареждане на спирките.' });
      res.json({ route, stops: stopRows || [] });
    });
  });
});

// Create route with stops
router.post('/', (req, res) => {
  const { name, route_date, truck_id, status = 'planned', stops = [] } = req.body;
  if (!name || !route_date) return res.status(400).json({ error: 'Липсват име или дата.' });
  if (!truck_id) return res.status(400).json({ error: 'Камионът е задължителен.' });

  db.query(
    'INSERT INTO routes (name, route_date, truck_id, status) VALUES (?,?,?,?)',
    [name, route_date, truck_id, status],
    (err, result) => {
      if (err) return res.status(400).json({ error: 'Грешка при създаване на маршрут.' });
      const routeId = result.insertId;
      if (!Array.isArray(stops) || !stops.length) {
        return res.status(201).json({ id: routeId });
      }

      const values = stops
        .filter(s => s && s.container_id)
        .map((s, idx) => ([
          routeId,
          s.container_id,
          s.sequence ?? idx + 1,
          s.status || 'planned',
          s.planned_time || null,
          s.completed_time || null,
        ]));

      if (!values.length) return res.status(201).json({ id: routeId });

      db.query(
        'INSERT INTO route_stops (route_id, container_id, sequence, status, planned_time, completed_time) VALUES ?',
        [values],
        (err2) => {
        if (err2) return res.status(400).json({ error: 'Грешка при създаване на спирките.' });
          res.status(201).json({ id: routeId });
        }
      );
    }
  );
});

// Update route status or truck assignment
router.patch('/:id', (req, res) => {
  const id = Number(req.params.id);
  const { name, route_date, truck_id, status } = req.body;
  const fields = [];
  const params = [];
  if (name !== undefined) { fields.push('name=?'); params.push(name); }
  if (route_date !== undefined) { fields.push('route_date=?'); params.push(route_date); }
  if (truck_id !== undefined) { fields.push('truck_id=?'); params.push(truck_id); }
  if (status !== undefined) { fields.push('status=?'); params.push(status); }

  if (!fields.length) return res.json({ ok: true });
  params.push(id);

  db.query(`UPDATE routes SET ${fields.join(', ')} WHERE id=?`, params, (err, result) => {
    if (err) return res.status(400).json({ error: 'Грешка при обновяване.' });
    if (result.affectedRows === 0) return res.status(404).json({ error: 'Не е намерено.' });
    res.json({ ok: true });
  });
});

// Update stop status/timestamps
router.patch('/:id/stops/:stopId', (req, res) => {
  const { status, completed_time } = req.body;
  const id = Number(req.params.id);
  const stopId = Number(req.params.stopId);
  const fields = [];
  const params = [];
  if (status !== undefined) { fields.push('status=?'); params.push(status); }
  if (completed_time !== undefined) { fields.push('completed_time=?'); params.push(completed_time); }
  if (!fields.length) return res.json({ ok: true });
  params.push(stopId, id);
  db.query(`UPDATE route_stops SET ${fields.join(', ')} WHERE id=? AND route_id=?`, params, (err, result) => {
    if (err) return res.status(400).json({ error: 'Грешка при обновяване на спирка.' });
    if (result.affectedRows === 0) return res.status(404).json({ error: 'Не е намерено.' });
    res.json({ ok: true });
  });
});

// Delete route 
router.delete('/:id', (req, res) => {
  db.query('DELETE FROM routes WHERE id=?', [req.params.id], (err, result) => {
    if (err) return res.status(400).json({ error: 'Грешка при изтриване.' });
    if (result.affectedRows === 0) return res.status(404).json({ error: 'Не е намерено.' });
    res.json({ ok: true });
  });
});

module.exports = router;
