/* TruWork Electric share card: offline copy of card/ only. Cache name changes with every build. */
var CACHE = "truwork-card-75f03970ec23";
var PRECACHE = ["./", "index.html", "card.css", "card.js", "manifest.webmanifest", "TruWork-Electric.vcf", "icons/icon-192.png", "icons/icon-512.png", "icons/maskable-512.png", "icons/apple-touch-icon.png", "../site.config.js", "../brand/logo.svg", "../favicon.ico", "../favicon-16.svg", "../assets/fonts/archivo-variable-latin.woff2", "../assets/fonts/inter-variable-latin.woff2", "../assets/js/analytics.js"];
self.addEventListener("install", function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) {
    return Promise.all(PRECACHE.map(function (u) { return c.add(new Request(u, { cache: "reload" })).catch(function () {}); }));
  }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener("activate", function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k.indexOf("truwork-card-") === 0 && k !== CACHE; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
/* Cache first, then refresh the copy in the background (next visit shows the update). */
self.addEventListener("fetch", function (e) {
  var req = e.request;
  if (req.method !== "GET") return;
  var url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  var nav = req.mode === "navigate";
  var known = nav || PRECACHE.some(function (p) { return new URL(p, self.registration.scope).pathname === url.pathname; });
  if (!known) return;
  var key = nav ? new URL("./", self.registration.scope).href : req;
  e.respondWith(caches.open(CACHE).then(function (cache) {
    return cache.match(key, { ignoreSearch: true }).then(function (hit) {
      var net = fetch(req).then(function (res) {
        if (res && res.ok && res.type === "basic") cache.put(key, res.clone());
        return res;
      });
      if (hit) { e.waitUntil(net.catch(function () {})); return hit; }
      return net;
    });
  }));
});
