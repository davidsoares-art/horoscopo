// Funciona sem rede: guarda a app na instalação.
const V = 'mapa-astral-10';
const F = ['./', 'index.html', 'estilo.css', 'questionario.html', 'questionario.css', 'manifest.webmanifest', 'dados/amostra.json', ...['glifos', 'figtree-latin-wght-normal', 'figtree-latin-ext-wght-normal', 'young-serif-latin-400-normal', 'young-serif-latin-ext-400-normal'].map(n => `tipos/${n}.woff2`), 'icones/icone.svg', 'icones/icone-192.png', ...['portugal', 'brasil', 'leste', 'medio-oriente', 'asia-sul', 'outros'].map(z => `dados/locais/${z}.csv`), ...['app', 'calculo', 'tempo', 'constantes', 'analise', 'textos', 'roda', 'lugares', 'colar', 'algoritmo', 'versoes', 'copia', 'questionario', 'respostas', 'posicoes', 'ceu', 'pessoas', 'musica'].map(n => `js/${n}.js`), ...['calibracao', 'dimensoes', 'modelo', 'motor', 'nuances', 'paginas', 'pontos', 'questionario', 'referencia', 'textos'].map(n => `personalidade/${n}.js`), 'vendor/swisseph/src/swisseph.js', ...['swisseph.js', 'swisseph.wasm', 'swisseph-dados.txt'].map(e => `vendor/swisseph/wasm/${e}`)];
self.addEventListener('install', e => e.waitUntil(caches.open(V).then(c => c.addAll(F.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('mapa-astral-') && k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET') return;
  if (u.origin !== location.origin) return;
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(r => r ?? fetch(e.request).then(x => { const c = x.clone(); if (x.ok) caches.open(V).then(k => k.put(e.request, c)); return x; })));
});
