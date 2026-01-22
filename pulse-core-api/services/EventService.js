// Validates and stores incoming events using EventRepository
const Event = require("../models/Event");
const EventRepository = require("../repositories/EventRepository");
const LeadService = require("./LeadService");

class EventService {
  static async create(eventPayload) {
    if (!eventPayload.event_type || !eventPayload.page_url) {
      throw new Error("Invalid event payload");
    }

    const event = new Event(eventPayload);
    await EventRepository.save(event);

    if (
      event.event_type === "form_submit" &&
      event.metadata?.email
    ) {
      await LeadService.createLeadFromEvent(event);
    }
  }
}

module.exports = EventService;






