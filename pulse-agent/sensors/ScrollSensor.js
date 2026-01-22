// Tracks scroll depth (25%, 50%, 75%, 100%) with a passive listener
import { EventBuilder } from "./EventBuilder.js";

export class ScrollSensor {
  static init(dispatcher, context) {
    const thresholds = [25, 50, 75, 100];
    const triggered = new Set();

    window.addEventListener("scroll", () => {
      const scrollTop = window.scrollY;
      const maxScroll =
        document.documentElement.scrollHeight - window.innerHeight;

      if (maxScroll <= 0) return;

      const percent = Math.round((scrollTop / maxScroll) * 100);

      thresholds.forEach((t) => {
        if (percent >= t && !triggered.has(t)) {
          triggered.add(t);

          dispatcher.send(
            EventBuilder.build("scroll_depth", context, {
              percent: t,
            })
          );
        }
      });
    });
  }
}
