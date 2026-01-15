// Service Worker is less critical for a Capacitor app since files are bundled locally,
// but it's good practice to have an empty one or simple fetch handler to prevent 404s if referenced.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', () => self.clients.claim());