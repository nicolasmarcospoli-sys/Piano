// Piano Práctica — servicio para abrir la app SIN internet.
// Regla: con internet SIEMPRE se usa la versión nueva de la app (y se guarda una copia); la copia guardada solo se usa
// si no hay conexión o si la red no responde en 6 s. Así nunca queda "pegada" una versión vieja.
// El sonido del piano no pasa por acá: la app ya lo guarda por su cuenta (Cache Storage 'piano-sonido-1').
const C = 'piano-app-1';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const r = e.request; if (r.method !== 'GET') return;
  const u = new URL(r.url); if (u.origin !== location.origin) return;
  if (r.mode === 'navigate') { e.respondWith(pagina(r, u)); return }
  if (/\.(png|webmanifest)$/.test(u.pathname)) e.respondWith(caches.open(C).then(c => c.match(r).then(m => m || fetch(r).then(f => { if (f.ok) c.put(r, f.clone()); return f }))));
});
async function pagina(r, u) {
  const c = await caches.open(C), clave = u.origin + u.pathname;
  // 'no-cache' = preguntar siempre al servidor si hay versión nueva (si no cambió, responde al instante sin volver a bajarla)
  const red = fetch(u.href, { cache: 'no-cache', credentials: 'same-origin' }).then(f => { if (f.ok) c.put(clave, f.clone()); return f });
  try { return await Promise.race([red, new Promise((_, no) => setTimeout(no, 6000))]) }
  catch (e) { red.catch(() => { }); return (await c.match(clave)) || red }
}
