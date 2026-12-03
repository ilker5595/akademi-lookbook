const ONBELLEK_ADI = 'akademi-lookbook-v12';

self.addEventListener('install', () => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((isimler) =>
      Promise.all(
        isimler
          .filter((ad) => ad !== ONBELLEK_ADI)
          .map((ad) => caches.delete(ad))
      )
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  // Ağ öncelikli: çevrimiçiyken güncel kataloğu al, çevrimdışıyken önbellekten sun
  event.respondWith(
    fetch(request)
      .then((yanit) => {
        if (yanit.ok) {
          const kopya = yanit.clone();
          caches.open(ONBELLEK_ADI).then((cache) => cache.put(request, kopya));
        }
        return yanit;
      })
      .catch(() => caches.match(request))
  );
});
