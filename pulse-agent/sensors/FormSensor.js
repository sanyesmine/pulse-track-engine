// Tracks form submissions using submit events and fallback for button clicks inside forms
import { EventBuilder } from "./EventBuilder.js";

export class FormSensor {
  static init(dispatcher, context) {
    document.addEventListener("submit", (e) => {
      const form = e.target;
      if (!(form instanceof HTMLFormElement)) return;

      dispatcher.send(
        EventBuilder.build("form_submit", context, {
          form_id: form.id || null,
          form_name: form.name || null,
          action: form.action || null,
          method: form.method || "GET",
          ///aaajout
          email: window.pulseMetadata?.email || null
        })
      );
    }, { capture: true }); 

    document.addEventListener("click", (e) => {
      const btn = e.target.closest("button, input[type='submit']");
      if (!btn) return;

      const form = btn.closest("form");
      if (!form) return;

      dispatcher.send(
        EventBuilder.build("form_submit", context, {
          form_id: form.id || null,
          form_name: form.name || null,
          action: form.action || null,
          method: form.method || "GET",
        })
      );
    }, { capture: true });
  }
}
