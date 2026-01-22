// Handles incoming events from PulseAgent.js pixel
const EventService = require("../services/EventService");

exports.handleEvent = async (req, res) => {
  try {
    const events = Array.isArray(req.body) ? req.body : [req.body];

    for (const payload of events) {
      await EventService.create(payload);
    }

    res.status(200).json({ success: true });
  } catch (e) {
    console.error("Event error:", e.message);
    res.status(400).json({ error: "invalid_event" });
  }
};
