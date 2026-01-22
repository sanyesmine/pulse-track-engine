// Handles business logic related to leads.
// Checks events, determines first-touch attribution, and creates leads if they don't exist.
const LeadRepository = require("../repositories/LeadRepository");
const pool = require("../db/pool");

class LeadService {
  static async createLeadFromEvent(event) {
    if (!event.anon_id) return;

    const existing = await LeadRepository.findByAnonId(event.anon_id);
    if (existing) return;

    const firstTouchResult = await pool.query(
      `
      SELECT source, campaign_id
      FROM pulse_events
      WHERE anon_id = $1
      ORDER BY occurred_at ASC
      LIMIT 1
      `,
      [event.anon_id]
    );

    const firstTouch = firstTouchResult.rows[0] || {};

    await LeadRepository.create({
      anon_id: event.anon_id,
      email: event.metadata?.email || null,
      first_source: firstTouch.source || null,
      first_campaign: firstTouch.campaign_id || null,
    });

    console.log("[LeadService] Lead created for anon:", event.anon_id);
  }
}

module.exports = LeadService;
