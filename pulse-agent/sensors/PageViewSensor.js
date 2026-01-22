// Sends a page_view event when the page loads
import { EventBuilder } from "./EventBuilder.js";

export class PageViewSensor {
  static capture(dispatcher, context) {
    const event = EventBuilder.build("page_view", context);
    dispatcher.send(event);
  }
}
