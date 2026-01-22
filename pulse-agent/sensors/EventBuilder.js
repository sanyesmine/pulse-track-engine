// Standardizes event objects for all sensors to ensure consistent format
export class EventBuilder {
  static build(type, context, metadata = {}) {
    return {
      event_type: type,
      page_url: window.location.href,
      timestamp: new Date().toISOString(),
      anonymous_id: context.anonymous_id,
      session_id: context.session_id,
      source: context.source,
      campaign_id: context.campaign_id,
      referrer: context.referrer,
      metadata,
    };
  }
}
