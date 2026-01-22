// Responsible for detecting traffic information from URL and referrer
// Includes UTM source, medium, campaign, and referrer for analytics
export class TrafficContext {
  static detect() {
    const params = new URLSearchParams(window.location.search);

    return {
      source: params.get("utm_source") || "direct",
      medium: params.get("utm_medium"),
      campaign_id: params.get("utm_campaign"),
      referrer: document.referrer || null,
    };
  }
}
