// Provides aggregated data for dashboard (overview, recent events, time series, active sessions)
const pool = require("../db/pool");
class AnalyticsService {

  static async getOverview() {
    const queries = {
      totalEvents: `
        SELECT COUNT(*)::int AS count
        FROM pulse_events
      `,

      uniqueVisitors: `
        SELECT COUNT(DISTINCT anonymous_id)::int AS count
        FROM pulse_events
      `,

      uniqueSessions: `
        SELECT COUNT(DISTINCT session_id)::int AS count
        FROM pulse_events
      `,

      eventsByType: `
        SELECT
          event_type,
          COUNT(*)::int AS count
        FROM pulse_events
        GROUP BY event_type
        ORDER BY count DESC
      `,

      topSources: `
        SELECT
          COALESCE(source, 'direct') AS source,
          COUNT(*)::int AS count
        FROM pulse_events
        GROUP BY source
        ORDER BY count DESC
        LIMIT 5
      `,

      recentActivity: `
        SELECT
          DATE_TRUNC('hour', occurred_at) AS hour,
          COUNT(*)::int AS count
        FROM pulse_events
        WHERE occurred_at >= NOW() - INTERVAL '24 hours'
        GROUP BY hour
        ORDER BY hour ASC
      `
    };

    const [
      totalEvents,
      uniqueVisitors,
      uniqueSessions,
      eventsByType,
      topSources,
      recentActivity
    ] = await Promise.all([
      pool.query(queries.totalEvents),
      pool.query(queries.uniqueVisitors),
      pool.query(queries.uniqueSessions),
      pool.query(queries.eventsByType),
      pool.query(queries.topSources),
      pool.query(queries.recentActivity)
    ]);

    return {
      totalEvents: totalEvents.rows[0].count,
      uniqueVisitors: uniqueVisitors.rows[0].count,
      uniqueSessions: uniqueSessions.rows[0].count,
      eventsByType: eventsByType.rows,
      topSources: topSources.rows,
      recentActivity: recentActivity.rows
    };
  }


  static async getRecentEvents(limit = 20) {
    const query = `
      SELECT *
      FROM pulse_events
      ORDER BY occurred_at DESC
      LIMIT $1
    `;
    const result = await pool.query(query, [limit]);
    return result.rows;
  }


  static async getTimeSeriesData(days = 7) {
    const query = `
      SELECT
        DATE(occurred_at) AS date,
        event_type,
        COUNT(*)::int AS count
      FROM pulse_events
      WHERE occurred_at >= NOW() - INTERVAL '${days} days'
      GROUP BY DATE(occurred_at), event_type
      ORDER BY date ASC
    `;
    const result = await pool.query(query);
    return result.rows;
  }


  static async getActiveSessions() {
    const query = `
      SELECT
        session_id,
        anonymous_id,
        COUNT(*)::int AS event_count,
        MIN(occurred_at) AS started_at,
        MAX(occurred_at) AS last_activity,
        ARRAY_AGG(DISTINCT event_type) AS event_types
      FROM pulse_events
      WHERE occurred_at >= NOW() - INTERVAL '1 hour'
      GROUP BY session_id, anonymous_id
      ORDER BY last_activity DESC
    `;
    const result = await pool.query(query);
    return result.rows;
  }

  static async getFunnelData() {
  const steps = ["page_view", "scroll_depth", "form_submit"];

  const results = [];

  for (const step of steps) {
    const query = `
      SELECT COUNT(DISTINCT anonymous_id)::int AS users
      FROM pulse_events
      WHERE event_type = $1
    `;

    const result = await pool.query(query, [step]);

    results.push({
      step,
      users: result.rows[0].users,
    });
  }

  return { steps: results };
}


static async getSummary() {
    const result = await pool.query(`
      SELECT 
        event_type,
        COUNT(*) AS total_events,
        COUNT(DISTINCT anonymous_id) AS unique_users
      FROM pulse_events
      GROUP BY event_type
      ORDER BY total_events DESC
    `);

    return result.rows;
  }

}

module.exports = AnalyticsService;
