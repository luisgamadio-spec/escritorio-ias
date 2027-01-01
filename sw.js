const VERSION = "escritorio-ias-v4";
const SHELL_CACHE = VERSION + "-shell";
const DATA_CACHE = VERSION + "-data";
const scope = self.registration.scope;
const abs = (p) => new URL(p, scope).href;
const SHELL = [
  "./", "./index.html", "./app.js", "./style.css", "./manifest.webmanifest",
  "./fonts/IBMPlexSans-var.woff", "./fonts/OFL.txt",
  "./vendor/three.module.min.js",
  "./icons/icon-192.png", "./icons/icon-512.png", "./icons/icon-maskable-512.png"
].map(abs);
const STATUS = abs("./status.json");

self.addEventListener("install", (event) => {
  event.waitUntil((async () => {
    const shell = await caches.open(SHELL_CACHE);
    await shell.addAll(SHELL.map(url => new Request(url, {cache:"reload"})));
    const data = await caches.open(DATA_CACHE);
    try {
      const r = await fetch(STATUS, {cache:"no-store"});
      if (r.ok) await data.put(STATUS, r);
    } catch (e) {}
    await self.skipWaiting();
  })());
});

self.addEventListener("activate", (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(k => k.startsWith("escritorio-ias-") && k !== SHELL_CACHE && k !== DATA_CACHE).map(k => caches.delete(k)));
    await self.clients.claim();
  })());
});

async function networkFirst(event, key, cacheName, isData) {
  const cache = await caches.open(cacheName);
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 8000);
  try {
    const response = await fetch(event.request.url, {cache:"no-store", signal:controller.signal});
    if (!response.ok) throw new Error("HTTP " + response.status);
    await cache.put(key, response.clone());
    return response;
  } catch (error) {
    let cached = await cache.match(key);
    if (!cached && cacheName === SHELL_CACHE && event.request.mode === "navigate") cached = await cache.match(abs("./index.html"));
    if (!cached) return new Response("Sem conexão", {status:503,statusText:"Offline"});
    if (isData) {
      const headers = new Headers(cached.headers);
      headers.set("X-Escritorio-Offline","1");
      return new Response(await cached.blob(), {status:cached.status,headers});
    }
    return cached;
  } finally {
    clearTimeout(timer);
  }
}

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin || !url.href.startsWith(scope)) return;
  const clean = url.origin + url.pathname;
  if (clean === STATUS) {
    event.respondWith(networkFirst(event, STATUS, DATA_CACHE, true));
  } else if (req.mode === "navigate" && (clean === scope || clean === abs("./index.html"))) {
    event.respondWith(networkFirst(event, abs("./index.html"), SHELL_CACHE, false));
  } else if (SHELL.includes(clean)) {
    event.respondWith(networkFirst(event, clean, SHELL_CACHE, false));
  }
});
