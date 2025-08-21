const { Pool } = require('pg');

let pool;
try {
  pool = new Pool({
    user: 'postgres', 
    host: 'localhost',
    database: 'holidays_pack',
    password: 'admin',
    port: 5432,
  });
} catch (err) {
  console.error('Erreur de connexion à la base de données:', err);
}

module.exports = pool;