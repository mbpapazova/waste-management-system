const mysql = require('mysql');
// create a connection pool
const pool = mysql.createPool({
  host: 'localhost',
  user: 'root',
  password: 'Mimcho66+', 
  database: 'waste_management',
  connectionLimit: 10
});

// helper function to perform queries
function query(sql, params, cb) {
  pool.getConnection((err, conn) => {
    if (err) return cb(err);
    conn.query(sql, params, (qErr, results) => {
      conn.release();
      cb(qErr, results);
    });
  });
}

module.exports = { pool, query };
