// Handles batching and asynchronous sending of events to the server
export class HttpDispatcher {
  static queue = [];
  static sending = false;
  static FLUSH_INTERVAL = 3000;
  static MAX_BATCH = 10;
  static ENDPOINT = "http://localhost:4000/events";

  static init() {
    setInterval(() => this.flush(), this.FLUSH_INTERVAL);
  }

  static send(event) {
    this.queue.push(event);

    if (this.queue.length >= this.MAX_BATCH) {
      this.flush();
    }
  }

  static async flush() {
    if (this.sending || this.queue.length === 0) return;

    this.sending = true;
    const batch = this.queue.splice(0, this.queue.length);

    try {
      await fetch(this.ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(batch),
        keepalive: true,
      });
      console.log(`[Pulse] Sent ${batch.length} events`);
    } catch (e) {
      console.error("[Pulse] Send failed, retrying");
      this.queue.unshift(...batch);
    } finally {
      this.sending = false;
    }
  }
}
