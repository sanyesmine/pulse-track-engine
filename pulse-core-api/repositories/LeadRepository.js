// Handles database interactions for leads.
// Provides methods to create a lead and fetch a lead by anonymous ID
const pool = require("../db/pool");

class LeadRepository {
  static async findByAnonId(anonId) {
    const result = await pool.query(
      `SELECT * FROM pulse_leads WHERE anon_id = $1`,
      [anonId]
    );
    return result.rows[0];
  }

  static async create({ anon_id, email, first_source, first_campaign }) {
    const query = `
      INSERT INTO pulse_leads (anon_id, email, first_source, first_campaign)
      VALUES ($1, $2, $3, $4)
      RETURNING *
    `;

    const values = [anon_id, email, first_source, first_campaign];
    const result = await pool.query(query, values);
    return result.rows[0];
  }
}

module.exports = LeadRepository;
