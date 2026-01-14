const express = require('express');
const router = express.Router();
const db = require('../db');

// GET /api/alerts
// Returns lightweight alerts for dashboard: problematic container statuses and high fill levels.
router.get('/', (req, res) => {
  const data = {
    damagedMissing: [],
    highFill: [],
  };

  // 1) Containers that are damaged/missing/maintenance
  const q1 = `
    SELECT c.id, c.code, c.status, c.type, a.city, a.district, a.street, a.number
    FROM containers c
    LEFT JOIN addresses a ON a.id = c.address_id
    WHERE c.status IN ('damaged','missing','maintenance')
    ORDER BY FIELD(c.status, 'missing','damaged','maintenance'), c.id DESC
    LIMIT 50
  `;

  // 2) Recent high fill updates (>=85% in last 48h), excluding ones that have been emptied afterwards
  const q2 = `
    SELECT e.id, e.container_id, e.value, e.created_at, c.code, c.type, a.city, a.district
    FROM container_events e
    LEFT JOIN containers c ON c.id = e.container_id
    LEFT JOIN addresses a ON a.id = c.address_id
    LEFT JOIN (
      SELECT container_id, MAX(created_at) AS last_emptied_at
      FROM container_events
      WHERE event_type = 'emptied'
      GROUP BY container_id
    ) le ON le.container_id = e.container_id
    WHERE e.event_type = 'fill_update'
      AND e.value IS NOT NULL
      AND e.value >= 85
      AND e.created_at >= NOW() - INTERVAL 2 DAY
      AND (le.last_emptied_at IS NULL OR le.last_emptied_at < e.created_at)
    ORDER BY e.created_at DESC
    LIMIT 50
  `;

  db.query(q1, [], (e1, rows1) => {
    if (e1) return res.status(500).json({ error: 'Грешка при зареждане на проблемните контейнери.' });
    data.damagedMissing = rows1 || [];

    db.query(q2, [], (e2, rows2) => {
      if (e2) return res.status(500).json({ error: 'Грешка при зареждане на контейнери с висока пълнота.' });
      data.highFill = rows2 || [];
      res.json(data);
    });
  });
});

module.exports = router;
