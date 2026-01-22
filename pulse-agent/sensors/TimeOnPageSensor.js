// Tracks how long the user stays on the page (default: 10s, 30s, 60s)
import { EventBuilder } from "./EventBuilder.js";

export default class TimeOnPageSensor {
  constructor(dispatcher, context, intervals = [10000, 30000, 60000]) {
    this.dispatcher = dispatcher;
    this.context = context;
    this.intervals = intervals;
    this.fired = new Set();
  }

  init() {
    this.intervals.forEach((ms) => {
      setTimeout(() => {
        if (this.fired.has(ms)) return;
        this.fired.add(ms);

        this.dispatcher.send(
          EventBuilder.build("time_on_page", this.context, {
            duration_ms: ms,
          })
        );
      }, ms);
    });
  }
}
