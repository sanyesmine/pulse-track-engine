// PostgreSQL database connection pool
const { Pool } = require("pg");

const pool = new Pool({
  connectionString: "postgres://pulse:pulse@localhost:5432/pulse_db",
});

module.exports = pool;
