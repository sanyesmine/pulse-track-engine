// Handles database persistence for events 
const pool = require("../db/pool");

class EventRepository {
  static async save(event) {
    const query = `
      INSERT INTO pulse_events
      (
        event_type,
        page_url,
        anonymous_id,
        session_id,
        source,
        campaign_id,
        referrer,
        metadata,
        occurred_at
      )
      VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)
    `;

    const values = [
      event.event_type,
      event.page_url,
      event.anonymous_id,
      event.session_id,
      event.source,
      event.campaign_id,
      event.referrer,
      JSON.stringify(event.metadata),
      event.occurred_at,
    ];

    try {
      await pool.query(query, values);
      console.log("[EventRepository] Saved event:", event.event_type);
    } catch (err) {
      console.error("[EventRepository] DB ERROR:", err.message);
      throw err;
    }
  
  }
}

module.exports = EventRepository;
