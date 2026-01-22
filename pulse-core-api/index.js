// Main entry point for Pulse Core API
// Sets up Express server, routes, and health check
require("dotenv").config();

const express = require("express");
const cors = require("cors");
const EventController = require("./controllers/EventController");
const AnalyticsController = require("./controllers/AnalyticsController");
const app = express();

app.use(cors());
app.use(express.json());

app.post("/events", EventController.handleEvent);

app.get("/api/analytics/overview", AnalyticsController.getOverview);
app.get("/api/events", AnalyticsController.getEvents);
app.get("/api/sessions/:sessionId", AnalyticsController.getSession);
app.get("/api/users/:anonymousId", AnalyticsController.getUserJourney);
app.get("/api/analytics/funnel", AnalyticsController.getFunnel);
app.get("/api/analytics/timeseries", AnalyticsController.getTimeSeries);
app.get("/api/analytics/sessions/active", AnalyticsController.getActiveSessions);
app.get("/api/analytics/insights", AnalyticsController.getLLMInsights);

app.get("/health", (req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

const PORT = process.env.PORT || 4000;

app.listen(PORT, () => {
  console.log(`
  ╔════════════════════════════════════════╗
  ║   Pulse Analytics API Running! 🚀     ║
  ╚════════════════════════════════════════╝
  Server: http://localhost:${PORT}
  `);
});

module.exports = app;