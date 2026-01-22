// Tracks clicks on <a> elements pointing to external links
import { EventBuilder } from "./EventBuilder.js";

export class ExternalLinkSensor {
  static init(dispatcher, context) {
    document.addEventListener("click", (e) => {
      const el = e.target.closest("a");
      if (!el) return;

      dispatcher.send(
        EventBuilder.build("external_link_click", context, {
          tag: el.tagName,
          id: el.id || null,
          class: el.className || null,
          text: el.innerText?.slice(0, 80) || null,
        })
      );
    });
  }
}

