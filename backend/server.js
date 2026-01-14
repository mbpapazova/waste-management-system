require('dotenv').config();

const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const db = require('./db'); // Pool + db.query

const app = express();
const port = process.env.PORT || 5000;

const { authenticate, authorizeAdmin } = require('./middleware/auth');

// --- Middleware
app.use(cors());
app.use(express.json());

// --- DB ping
db.pool.getConnection((err, conn) => {
  if (err) {
    console.error('Връзка с базата данни неуспешна:', err);
  } else {
    console.log('Connected to MySQL (pool)');
    conn.release();
  }
});

// --- Config
const JWT_SECRET = process.env.JWT_SECRET || 'my_super_secret_key';
const JWT_EXPIRES = process.env.JWT_EXPIRES || '8h';

// --- Auth middleware
function authGuard(req, res, next) {
  const h = req.headers.authorization || '';
  const token = h.startsWith('Bearer ') ? h.slice(7) : null;
  if (!token) return res.status(401).json({ error: 'Липсва токен.' });

  try {
    req.user = jwt.verify(token, JWT_SECRET);
    next();
  } catch (err) {
    return res.status(401).json({ error: 'Невалиден токен.' });
  }
}

// --- Healthcheck
app.get('/', (req, res) => {
  res.json({ ok: true, service: 'waste-management api' });
});

// -- Get all users (for testing)
app.get('/users', (req, res) => {
  db.query('SELECT * FROM users', [], (err, results) => {
    if (err) return res.status(500).send(err);
    res.json(results);
  });
});

// --- Auth: /register
app.post('/register', (req, res) => {
  const { username, password, role } = req.body;
  if (!username || !password || !role) {
    return res.status(400).json({ message: 'Всички полета са задължителни.' });
  }

  db.query('SELECT id FROM users WHERE username = ?', [username], (err, rows) => {
    if (err) return res.status(500).json({ message: 'Грешка при проверка на потребител.' });
    if (rows.length) return res.status(409).json({ message: 'Потребителското име вече съществува.' });

    bcrypt.hash(password, 10, (hashErr, hash) => {
      if (hashErr) return res.status(500).json({ message: 'Грешка при криптиране на паролата.' });

      db.query(
        'INSERT INTO users (username, password, role) VALUES (?, ?, ?)',
        [username, hash, role],
        (insErr) => {
          if (insErr) return res.status(500).json({ message: 'Грешка при запис в базата.' });
          res.status(201).json({ message: 'Успешна регистрация!' });
        }
      );
    });
  });
});

// --- Auth: /login
app.post('/login', (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) {
    return res.status(400).json({ message: 'Липсва потребител или парола.' });
  }

  db.query('SELECT * FROM users WHERE username = ?', [username], (err, rows) => {
    if (err) return res.status(500).json({ message: 'Грешка при заявката.' });
    if (!rows.length) return res.status(401).json({ message: 'Невалидни данни.' });

    const user = rows[0];
    bcrypt.compare(password, user.password, (cmpErr, match) => {
      if (cmpErr) return res.status(500).json({ message: 'Грешка при проверка на парола.' });
      if (!match) return res.status(401).json({ message: 'Невалидни данни.' });

      const token = jwt.sign(
        { id: user.id, role: user.role, username: user.username },
        JWT_SECRET,
        { expiresIn: JWT_EXPIRES }
      );
      res.json({ message: 'Успешен вход', token });
    });
  });
});

// --- API Routers
app.use('/api/containers', authGuard, require('./routes/containers'));
app.use('/api/metrics', authGuard, require('./routes/metrics'));
app.use('/api/events', authGuard, require('./routes/events'));
app.use('/api/alerts', authGuard, require('./routes/alerts'));
app.use('/api/trucks', authGuard, require('./routes/trucks'));
app.use('/api/routes', authGuard, require('./routes/routes'));
app.use('/api/subscribers', authGuard, require('./routes/subscribers'));
app.use('/api/violations', authGuard, require('./routes/violations'));
app.use('/api/users', authenticate, authorizeAdmin, require('./routes/users'));

// --- Start server
app.listen(port, () => {
  console.log(`Server running on http://localhost:${port}`);
});
