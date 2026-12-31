var CACHE_NAME = "cotizador-creditos-v2";
var ASSETS = [
  "./",
  "./index.html",
  "./manifest.json",
  "./icon-192.png",
  "./icon-512.png"
];

self.addEventListener("install", function(event){
  event.waitUntil(
    caches.open(CACHE_NAME).then(function(cache){
      return Promise.all(ASSETS.map(function(url){
        return fetch(new Request(url, { cache: "reload" })).then(function(res){
          if(res.ok) return cache.put(url, res);
        }).catch(function(){});
      }));
    })
  );
  self.skipWaiting();
});

self.addEventListener("activate", function(event){
  event.waitUntil(
    caches.keys().then(function(keys){
      return Promise.all(
        keys.filter(function(key){ return key !== CACHE_NAME; })
            .map(function(key){ return caches.delete(key); })
      );
    })
  );
  self.clients.claim();
});

// Con internet: siempre la última versión publicada. Sin internet: la guardada.
self.addEventListener("fetch", function(event){
  if(event.request.method !== "GET") return;
  event.respondWith(
    fetch(event.request, { cache: "no-store" }).then(function(response){
      if(response && response.ok && new URL(event.request.url).origin === self.location.origin){
        var copy = response.clone();
        caches.open(CACHE_NAME).then(function(cache){
          cache.put(event.request, copy);
        });
      }
      return response;
    }).catch(function(){
      return caches.match(event.request, { ignoreSearch: true }).then(function(cached){
        return cached || (event.request.mode === "navigate" ? caches.match("./index.html") : undefined);
      });
    })
  );
});
