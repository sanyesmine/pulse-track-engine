// Handles API requests for analytics and dashboard data.
// Serves aggregated metrics, session/user journeys, funnel data, and AI-generated insights.
const AnalyticsService = require("../services/AnalyticsService");
const LLMInsightService = require("../services/LLMInsightService");

class AnalyticsController {
  // GET /api/analytics/overview
  // Returns overall stats: total events, unique visitors/sessions, events by type, top sources, recent activity
   static async getOverview(req, res) {
    try {
      const data = await AnalyticsService.getOverview();
      res.json(data);
    } catch (error) {
      console.error("Analytics overview error:", error);
      res.status(500).json({ error: "Failed to fetch analytics" });
    }
  }

  // GET /api/events?limit=50&offset=0
  // Returns recent events with optional pagination
  static async getEvents(req, res) {
    try {
      const limit = parseInt(req.query.limit) || 50;
      const offset = parseInt(req.query.offset) || 0;
      
      const events = await AnalyticsService.getRecentEvents(limit, offset);
      res.json(events);
    } catch (error) {
      console.error("Get events error:", error);
      res.status(500).json({ error: "Failed to fetch events" });
    }
  }

    // GET /api/sessions/:sessionId
  // Returns all events in a specific session (session-level user journey)
  static async getSession(req, res) {
    try {
      const { sessionId } = req.params;
      const events = await AnalyticsService.getSessionEvents(sessionId);
      res.json(events);
    } catch (error) {
      console.error("Get session error:", error);
      res.status(500).json({ error: "Failed to fetch session" });
    }
  }

  // GET /api/users/:anonymousId
  // Returns full user journey across sessions for a given anonymous ID
  static async getUserJourney(req, res) {
    try {
      const { anonymousId } = req.params;
      const events = await AnalyticsService.getUserJourney(anonymousId);
      res.json(events);
    } catch (error) {
      console.error("Get user journey error:", error);
      res.status(500).json({ error: "Failed to fetch user journey" });
    }
  }

  // GET /api/analytics/funnel
  // Returns conversion funnel data
  static async getFunnel(req, res) {
    try {
      const data = await AnalyticsService.getFunnelData();
      res.json(data);
    } catch (error) {
      console.error("Get funnel error:", error);
      res.status(500).json({ error: "Failed to fetch funnel data" });
    }
  }

 // GET /api/analytics/timeseries?days=7
  // Returns events over time for charts
  static async getTimeSeries(req, res) {
    try {
      const days = parseInt(req.query.days) || 7;
      const data = await AnalyticsService.getTimeSeriesData(days);
      res.json(data);
    } catch (error) {
      console.error("Get timeseries error:", error);
      res.status(500).json({ error: "Failed to fetch timeseries data" });
    }
  }
  // GET /api/analytics/sessions/active
  // Returns active sessions in the last hour
  static async getActiveSessions(req, res) {
    try {
      const sessions = await AnalyticsService.getActiveSessions();
      res.json(sessions);
    } catch (error) {
      console.error("Get active sessions error:", error);
      res.status(500).json({ error: "Failed to fetch active sessions" });
    }
  }
  
  // GET /api/analytics/insights
  // Returns AI-generated insights based on funnel, events, and user behavior
   static async getLLMInsights(req, res) {
   try {
    const summary = await AnalyticsService.getSummary();
    const insights = await LLMInsightService.generateInsights(summary);

    res.json({
      insights,
      generated_at: new Date().toISOString(),
    });
  } catch (err) {
    console.error("LLM Insight error:", err);
    res.status(500).json({ error: "Failed to generate insights" });
  }
  }
}

module.exports = AnalyticsController;