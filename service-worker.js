const CACHE_NAME = 'daba-al-arabiyya-v1';
const AUDIO_ASSETS = [];
for(let d = 1; d <= 21; d++){
  for(let p = 1; p <= 5; p++){
    AUDIO_ASSETS.push(`./audio/ar${d}-${p}.mp3`);
  }
}
const ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './icons/icon-192.png',
  './icons/icon-512.png',
  ...AUDIO_ASSETS
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) =>
      // On utilise cache.add un par un (pas addAll) : un seul fichier audio
      // manquant ou en erreur ne doit pas empêcher la mise en cache du reste.
      Promise.all(ASSETS.map((url) => cache.add(url).catch(() => {})))
    )
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  // On ignore les requêtes vers d'autres domaines (ex: Google Fonts) pour ne pas casser le cache offline sur ces cas particuliers.
  if (event.request.method !== 'GET') return;

  event.respondWith(
    caches.match(event.request).then((cached) => {
      const network = fetch(event.request)
        .then((response) => {
          if (response && response.status === 200 && event.request.url.startsWith(self.location.origin)) {
            const clone = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
          }
          return response;
        })
        .catch(() => cached);
      return cached || network;
    })
  );
});
