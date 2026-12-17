// Service worker minimal : permet l'installation de l'application.
// Il ne met rien en cache : le jeu et le classement passent toujours par le réseau.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (event) => event.waitUntil(self.clients.claim()));
self.addEventListener('fetch', (event) => {
  event.respondWith(fetch(event.request));
});
