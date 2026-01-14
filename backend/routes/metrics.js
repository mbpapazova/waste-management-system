const express = require('express');
const router = express.Router();
const db = require('../db');

// GET /api/metrics/overview?days=7
router.get('/overview', (req, res) => {
  const days = Math.max(1, Math.min(90, Number(req.query.days) || 7));

  // Days CTE generates one row per day (inclusive today)
  const daysCte = `
    WITH RECURSIVE days_cte AS (
      SELECT CURDATE() - INTERVAL ? DAY AS d
      UNION ALL
      SELECT d + INTERVAL 1 DAY FROM days_cte WHERE d + INTERVAL 1 DAY <= CURDATE()
    )
  `;

  // Emptied count per day
  const qEmptied = `
    SELECT DATE(created_at) AS d, COUNT(*) AS cnt
    FROM container_events
    WHERE event_type='emptied' AND created_at >= NOW() - INTERVAL ? DAY
    GROUP BY DATE(created_at)
    ORDER BY d
  `;

  // Average fill per day (fill_update events)
  const qAvgFillByDay = `
    ${daysCte}
    SELECT dcte.d AS date, COALESCE(avg_tbl.avg_fill, 0) AS avg_fill
    FROM days_cte dcte
    LEFT JOIN (
      SELECT DATE(created_at) AS d, ROUND(AVG(value),1) AS avg_fill
      FROM container_events
      WHERE event_type='fill_update' AND value IS NOT NULL
        AND created_at >= NOW() - INTERVAL ? DAY
      GROUP BY DATE(created_at)
    ) avg_tbl ON avg_tbl.d = dcte.d
    ORDER BY dcte.d;
  `;

  // Overall average fill (fill_update events)
  const qAvgFillOverall = `
    SELECT ROUND(AVG(value), 1) AS avg_fill
    FROM container_events
    WHERE event_type='fill_update' AND value IS NOT NULL
      AND created_at >= NOW() - INTERVAL ? DAY
  `;

  // Status counts
  const qSnapshot = `
    SELECT
      SUM(status='damaged')   AS damagedCount,
      SUM(status='missing')   AS missingCount,
      COUNT(*)                AS totalContainers
    FROM containers
  `;

  // Status history per day 
  const qStatusHist = `
    ${daysCte}
    SELECT
      dcte.d AS date,
      (
        SELECT COUNT(*) FROM (
          SELECT c.id,
                 COALESCE(
                   (SELECT sh2.status FROM container_status_history sh2
                    WHERE sh2.container_id = c.id
                      AND sh2.created_at <= dcte.d + INTERVAL 23 HOUR + INTERVAL 59 MINUTE
                    ORDER BY sh2.created_at DESC LIMIT 1),
                   c.status
                 ) AS s
          FROM containers c
        ) t
        WHERE s = 'damaged'
      ) AS damaged,
      (
        SELECT COUNT(*) FROM (
          SELECT c.id,
                 COALESCE(
                   (SELECT sh2.status FROM container_status_history sh2
                    WHERE sh2.container_id = c.id
                      AND sh2.created_at <= dcte.d + INTERVAL 23 HOUR + INTERVAL 59 MINUTE
                    ORDER BY sh2.created_at DESC LIMIT 1),
                   c.status
                 ) AS s
          FROM containers c
        ) t
        WHERE s = 'missing'
      ) AS missing,
      (SELECT COUNT(*) FROM containers) AS total
    FROM days_cte dcte
    ORDER BY dcte.d;
  `;

  db.query(qEmptied, [days], (e1, rowsEmptied) => {
    if (e1) return res.status(500).json({ error: 'Грешка при изчисляване на извозванията.', detail: e1.message });

    db.query(qAvgFillByDay, [days, days], (eAvgDay, rowsAvgDay) => {
      if (eAvgDay) return res.status(500).json({ error: 'Грешка при изчисляване на средната пълнота по дни.', detail: eAvgDay.message });

      db.query(qAvgFillOverall, [days], (eAvg, rowsAvg) => {
        if (eAvg) return res.status(500).json({ error: 'Грешка при изчисляване на средната пълнота.', detail: eAvg.message });

        db.query(qSnapshot, [], (eSnap, rowsSnap) => {
          if (eSnap) return res.status(500).json({ error: 'Грешка при изчисляване на моментните стойности.', detail: eSnap.message });

          db.query(qStatusHist, [days], (eHist, rowsHist) => {
            if (eHist) return res.status(500).json({ error: 'Грешка при изчисляване на хронологията на статусите.', detail: eHist.message });

            const emptiedByDay = rowsEmptied.map(r => ({ date: String(r.d), count: Number(r.cnt) }));
            const avgFillByDay = rowsAvgDay.map(r => ({ date: String(r.date), value: Number(r.avg_fill ?? 0) }));
            const avgFillAtEmpty = rowsAvg?.[0]?.avg_fill != null ? Number(rowsAvg[0].avg_fill) : null;
            const { damagedCount, missingCount, totalContainers } = rowsSnap?.[0] || {};

            const damagedByDay = (rowsHist || []).map(r => ({ date: String(r.date), count: Number(r.damaged || 0) }));
            const missingByDay = (rowsHist || []).map(r => ({ date: String(r.date), count: Number(r.missing || 0) }));
            const totalByDay   = (rowsHist || []).map(r => ({ date: String(r.date), count: Number(r.total || 0) }));

            res.json({
              days,
              emptiedByDay,
              avgFillByDay,
              avgFillAtEmpty,
              damagedCount: Number(damagedCount || 0),
              missingCount: Number(missingCount || 0),
              totalContainers: Number(totalContainers || 0),
              damagedByDay,
              missingByDay,
              totalByDay,
            });
          });
        });
      });
    });
  });
});

module.exports = router;
