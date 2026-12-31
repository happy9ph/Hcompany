/* Notifications push du site Hcompany (clients, partenaires, Staff). Ce service worker ne fait QUE cela : aucun cache, aucune requête interceptée.
   Le serveur n'envoie que le titre et une phrase neutre ; le détail se lit dans la cloche, une fois connecté. */
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (event) => event.waitUntil(self.clients.claim()));

const windows = () => self.clients.matchAll({ type: "window", includeUncontrolled: true });

self.addEventListener("push", (event) => {
  let m = {};
  try { m = event.data.json(); } catch { /* message illisible : notification générique */ }
  event.waitUntil(Promise.all([
    self.registration.showNotification(m.title || "H-Company", { body: m.body || "", tag: m.tag, icon: "/icon-192.png", badge: "/badge-96.png" }),
    windows().then((all) => all.forEach((c) => c.postMessage("push"))),
  ]));
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  event.waitUntil((async () => {
    const all = await windows();
    const open = all.find((c) => c.visibilityState === "visible") || all[0];
    if (!open) return self.clients.openWindow("/#notifications");
    await open.focus().catch(() => undefined);
    open.postMessage("open-notifications");
  })());
});
