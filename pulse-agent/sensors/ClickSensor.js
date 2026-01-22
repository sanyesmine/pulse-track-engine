// Tracks clicks on input and button elements (CTA interactions)
import { EventBuilder } from "./EventBuilder.js";

export class ClickSensor {
  static init(dispatcher, context) {
    document.addEventListener("click", (e) => {
      const el = e.target.closest("input,button");
      if (!el) return;

      dispatcher.send(
        EventBuilder.build("cta_click", context, {
          tag: el.tagName,
          id: el.id || null,
          class: el.className || null,
          text: el.innerText?.slice(0, 80) || null,
        })
      );
    });
  }
}
