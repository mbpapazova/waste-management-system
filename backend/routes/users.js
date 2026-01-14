const express = require('express');
const router = express.Router();
const db = require('../db');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

// Middleware check for admin role
function requireAdmin(req, res, next) {
// check if user is admin else return 403
  if (!req.user || req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Необходими са администраторски права.' });
  }
  next();
}

// GET /api/users list of users (only admin)
router.get('/', requireAdmin, (req, res) => {
  db.query('SELECT id, username, role, created_at FROM users', [], (err, rows) => {
    if (err) return res.status(500).json({ error: 'Грешка при зареждане на потребителите.' });
    res.json(rows);
  });
});

// POST /api/users create user (only admin)
router.post('/', requireAdmin, (req, res) => {
  const { username, password, role } = req.body;
  if (!username || !password || !role) {
    return res.status(400).json({ error: 'Всички полета са задължителни.' });
  }

  db.query('SELECT id FROM users WHERE username=?', [username], (err, rows) => {
    if (err) return res.status(500).json({ error: 'Грешка при заявка към базата.' });
    if (rows.length) return res.status(409).json({ error: 'Потребителското име вече съществува.' });

    bcrypt.hash(password, 10, (hashErr, hash) => {
      if (hashErr) return res.status(500).json({ error: 'Грешка при криптиране на паролата.' });

      db.query(
        'INSERT INTO users (username, password, role) VALUES (?,?,?)',
        [username, hash, role],
        (insErr, result) => {
          if (insErr) return res.status(500).json({ error: 'Грешка при запис в базата.' });
          res.status(201).json({ id: result.insertId, username, role });
        }
      );
    });
  });
});

// PATCH /api/users/:id/role change user role (only admin)
router.patch('/:id/role', requireAdmin, (req, res) => {
  const { role } = req.body;
  db.query('UPDATE users SET role=? WHERE id=?', [role, req.params.id], (err) => {
    if (err) return res.status(500).json({ error: 'Грешка при обновяване на роля.' });
    res.json({ ok: true });
  });
});

// DELETE /api/users/:id delete user (only admin)
router.delete('/:id', requireAdmin, (req, res) => {
  db.query('DELETE FROM users WHERE id=?', [req.params.id], (err) => {
    if (err) return res.status(500).json({ error: 'Грешка при изтриване.' });
    res.json({ ok: true });
  });
});

module.exports = router;
