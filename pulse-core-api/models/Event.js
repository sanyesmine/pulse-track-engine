// Event model represents a single tracking event
class Event {
  constructor(payload) {
    this.event_type = payload.event_type;
    this.page_url = payload.page_url;

    this.anonymous_id = payload.anonymous_id;
    this.session_id = payload.session_id;

    this.source = payload.source || null;
    this.campaign_id = payload.campaign_id || null;
    this.referrer = payload.referrer || null;

    this.metadata = payload.metadata || {};
    this.occurred_at = payload.timestamp;
  }
}

module.exports = Event;
