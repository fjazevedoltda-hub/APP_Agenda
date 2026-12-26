/* Painel Agenda — service worker: guarda o app para abrir sem internet. Ao publicar uma versão nova,
   mude APP_VER em index.html, a versão em version.json e o CACHE abaixo (os três iguais). */
const CACHE = 'painel-agenda-1.9.5';
const FILES = ['./', 'index.html', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'apple-touch-icon.png', 'jspdf.umd.min.js', 'jspdf.plugin.autotable.min.js', 'logo-construcap.jpg', 'pdf-lib.min.js', 'agenda-pdf.js'];
// V1.8.0: busca os arquivos sempre no servidor ao instalar (não reaproveita a memória do navegador)
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' }))))); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('message', e => { if (e.data === 'atualizar') self.skipWaiting(); });
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  if (url.pathname.endsWith('version.json') || url.pathname.endsWith('onedrive.json')) return; // sempre da rede: é assim que o app descobre a versão nova
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(r => r || fetch(e.request)));
});
