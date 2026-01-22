// Generates or retrieves a persistent anonymous user ID stored in a cookie
export class AnonymousIdentity {
  static COOKIE_NAME = "pulse_anon_id";

  static get() {
    let id = this.read();
    if (!id) {
      id = crypto.randomUUID();
      this.write(id);
    }
    return id;
  }

  static read() {
    const match = document.cookie.match(
      new RegExp(`(^| )${this.COOKIE_NAME}=([^;]+)`)
    );
    return match ? match[2] : null;
  }

  static write(value) {
    document.cookie = `${this.COOKIE_NAME}=${value}; max-age=31536000; path=/`;
  }
}
