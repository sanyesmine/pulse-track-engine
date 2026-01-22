// Main agent file - boots the Pulse tracking system
import { HttpDispatcher } from "./transport/HttpDispatcher.js";
import { AnonymousIdentity } from "./identity/AnonymousIdentity.js";
import { SessionIdentity } from "./identity/SessionIdentity.js";
import { TrafficContext } from "./context/TrafficContext.js";

import { PageViewSensor } from "./sensors/PageViewSensor.js";
import { ScrollSensor } from "./sensors/ScrollSensor.js";
import { ClickSensor } from "./sensors/ClickSensor.js";
import { FormSensor } from "./sensors/FormSensor.js";
import { ExternalLinkSensor } from "./sensors/ExternalLinkSensor.js";
import TimeOnPageSensor from "./sensors/TimeOnPageSensor.js";

HttpDispatcher.init();

export class PulseAgent {
  static boot() {
    if (window.__pulseBooted) return;
    window.__pulseBooted = true;

    document.addEventListener("DOMContentLoaded", () => {
      const traffic = TrafficContext.detect();

      const context = {
        anonymous_id: AnonymousIdentity.get(),
        session_id: SessionIdentity.get(),
        ...traffic,
      };

      PageViewSensor.capture(HttpDispatcher, context);
      ScrollSensor.init(HttpDispatcher, context);
      FormSensor.init(HttpDispatcher, context);

      ClickSensor.init(HttpDispatcher, context);
      ExternalLinkSensor.init(HttpDispatcher, context);

      new TimeOnPageSensor(HttpDispatcher, context).init();

      console.log("[Pulse] Agent initialized");
    });
  }
}

/*  Boot the agent */
PulseAgent.boot();
