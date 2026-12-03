/* Brand Flow — App Shell. Cambiar la versión al actualizar los recursos. */
const VERSION = '10.4';
const CACHE_PREFIX = 'brandflow-shell-';
const SCOPE = new URL(self.registration.scope);
const CACHE_NAME = `${CACHE_PREFIX}${encodeURIComponent(SCOPE.pathname)}-${VERSION}`;

const APP_SHELL = [
  './index.html',
  './favicon.ico',
  './manifest.webmanifest',
  './assets/css/styles.css',
  './assets/css/fonts.css',
  './assets/js/app.js',
  './assets/js/contacto.js',
  './assets/js/cotizador.js',
  './assets/js/db.js',
  './assets/js/sync.js',
  './assets/js/instalacion.js',
  './assets/js/registro-sw.js',
  './assets/js/push.js',
  './assets/js/splash.js',
  './assets/icons/icon-192.png',
  './assets/icons/icon-512.png',
  './assets/icons/icon-192-maskable.png',
  './assets/icons/icon-512-maskable.png',
  './assets/fonts/unbounded.ttf',
  './assets/fonts/inter.ttf',
  './assets/img/portafolio/brand-flow.png',
  './assets/img/portafolio/palestino-events.png',
  './assets/img/portafolio/disenalum.png',
  './assets/img/portafolio/the-last-defense.webp',
  './assets/img/portafolio/videojuego-3d.webp',
  './assets/img/portafolio/realidad-virtual.webp',
  './assets/img/portafolio/mascota-3d.webp',
  './assets/img/portafolio/modelado-3d.webp',
  './assets/img/Edu-avatar.webp',
  './assets/img/Uzi-avatar.webp',
  './assets/img/Irving-avatar.webp',
  './assets/img/emi-avatar.webp',
  './assets/img/portafolio/dashboard-ia.webp',
  './assets/img/logo.svg',
  './assets/img/logo-horizontal.svg',
  './assets/svg/box.svg',
  './assets/svg/chart-no-axes-combined.svg',
  './assets/svg/circle-play.svg',
  './assets/svg/code-xml.svg',
  './assets/svg/fingerprint-pattern.svg',
  './assets/svg/gamepad-2.svg',
  './assets/svg/megaphone.svg',
  './assets/svg/rectangle-goggles.svg',
  './assets/svg/target.svg',
  './privacidad.html'
].map(path => new URL(path, SCOPE).href);
const HOME = new URL('./index.html', SCOPE).href;

// Precarga atómica: si falta un recurso, la versión anterior sigue activa.
self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE_NAME).then(cache =>
    cache.addAll(APP_SHELL.map(url => new Request(url, { cache: 'reload' })))
  ));
  // No forzar skipWaiting: las pestañas antiguas pueden seguir usando su versión.
});

self.addEventListener('activate', event => {
  const scopedPrefix = `${CACHE_PREFIX}${encodeURIComponent(SCOPE.pathname)}-`;
  event.waitUntil((async () => {
    const names = await caches.keys();
    await Promise.all(names.filter(name => name !== CACHE_NAME && (
      name.startsWith(scopedPrefix) ||
      (SCOPE.pathname === '/' && /^brandflow-shell-v\d/.test(name))
    )).map(name => caches.delete(name)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== SCOPE.origin) return;
  // Lista cerrada: API, administración, PHP y cualquier recurso no listado van a la red.
  const isHome = url.pathname === SCOPE.pathname || url.pathname === new URL(HOME).pathname;
  const key = request.mode === 'navigate' && isHome ? HOME :
    (APP_SHELL.includes(url.href) && request.mode !== 'navigate' ? url.href : null);
  if (!key) return;
  // Cache-first: HTML, CSS y JS pertenecen a la misma versión del App Shell.
  event.respondWith((async () => {
    const cache = await caches.open(CACHE_NAME);
    const stored = await cache.match(key);
    if (stored) return stored;
    // Si se expulsó un recurso, intentar recuperarlo sin cachear respuestas de error.
    try { return await fetch(request); } catch { return Response.error(); }
  })());
});
// Web Push v0.4: siempre mostrar una notificación visible al recibir un mensaje.
self.addEventListener('push', (event) => {
  let datos = {};
  try { if (event.data) datos = event.data.json(); } catch { /* usar texto de respaldo */ }
  const destino = datos.destino === 'admin' ? 'admin' : (datos.destino === 'cotizador' ? 'cotizador' : 'inicio');
  const url = destino === 'admin'
    ? new URL('./admin/', self.registration.scope).href
    : new URL('./#/' + destino, self.registration.scope).href;
  const titulo = typeof datos.titulo === 'string' ? datos.titulo.slice(0, 100) : 'BrandFlow';
  const cuerpo = typeof datos.mensaje === 'string' ? datos.mensaje.slice(0, 200) : 'Hay una nueva notificación.';
  event.waitUntil(self.registration.showNotification(titulo, {
    body: cuerpo,
    icon: new URL('./assets/icons/icon-192.png', self.registration.scope).href,
    badge: new URL('./assets/icons/icon-192.png', self.registration.scope).href,
    data: { url },
    tag: destino === 'admin' ? `brandflow-admin-${Number.isSafeInteger(datos.referencia) ? datos.referencia : 'nueva'}` : 'brandflow-prueba-push'
  }));
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();

  event.waitUntil((async () => {
    const base = new URL(self.registration.scope);

    const destinos = [
      new URL('./admin/', base).href,
      new URL('./#/inicio', base).href,
      new URL('./#/cotizador', base).href
    ];

    const recibido = event.notification.data?.url;

    const url = destinos.includes(recibido)
      ? recibido
      : destinos[1];

    const ventanas = await self.clients.matchAll({
      type: 'window',
      includeUncontrolled: true
    });

    for (const ventana of ventanas) {
      if (ventana.url === url) {
        try {
          await ventana.focus();
          return;
        } catch {
          // Abrir una ventana nueva si ya no está disponible.
        }
      }
    }
    const nuevaVentana = await self.clients.openWindow(url);

    if (nuevaVentana) {
      try {
        await nuevaVentana.focus();
      } catch (error) {
        console.warn('BrandFlow: no se pudo enfocar la ventana.', error);
      }
    }
  })());
});
