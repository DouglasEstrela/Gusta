self.addEventListener("push", (event) => {
  let payload = {};
  try {
    payload = event.data ? event.data.json() : {};
  } catch {
    payload = {};
  }
  const title =
    typeof payload.title === "string" && payload.title
      ? payload.title
      : "GUSTA";
  const body =
    typeof payload.body === "string" && payload.body
      ? payload.body
      : "Você tem um lembrete.";
  const tag = typeof payload.tag === "string" ? payload.tag : "gusta-reminder";
  const url =
    typeof payload.url === "string" &&
    (payload.url === "/alarmes" || payload.url.startsWith("/alarmes/"))
      ? payload.url
      : "/alarmes";
  event.waitUntil(
    self.registration.showNotification(title, { body, tag, data: { url } }),
  );
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const candidate =
    event.notification.data && typeof event.notification.data.url === "string"
      ? event.notification.data.url
      : "/alarmes";
  const requested =
    candidate === "/alarmes" || candidate.startsWith("/alarmes/")
      ? candidate
      : "/alarmes";
  const target = new URL(
    requested.startsWith("/") ? requested : "/alarmes",
    self.location.origin,
  ).href;
  event.waitUntil(
    self.clients
      .matchAll({ type: "window", includeUncontrolled: true })
      .then((windows) => {
        const existing = windows.find(
          (client) =>
            new URL(client.url).origin === self.location.origin &&
            new URL(client.url).pathname === "/alarmes",
        );
        return existing ? existing.focus() : self.clients.openWindow(target);
      }),
  );
});
