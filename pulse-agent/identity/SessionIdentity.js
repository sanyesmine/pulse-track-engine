// Generates or retrieves a session-specific ID stored in sessionStorage
export class SessionIdentity {
  static KEY = "pulse_session_id";

  static get() {
    let id = sessionStorage.getItem(this.KEY);
    if (!id) {
      id = crypto.randomUUID();
      sessionStorage.setItem(this.KEY, id);
    }
    return id;
  }
}
