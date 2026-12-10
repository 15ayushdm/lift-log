// Lift Log service worker.
//
// The point of this file is the gym: no signal, and the page still opens with
// your data. It precaches the page and the sign-in library, serves them from
// cache when the network is gone, and never caches anything from Supabase,
// which is live data and credentials.

var VERSION = 'lift-log-v1';
var SUPABASE_HOST = 'nufwvbyyymhojrvcnijy.supabase.co';

var SHELL = [
  './',
  './index.html',
  './manifest.webmanifest',
  './icon-192.png',
  './icon-512.png',
  './icon-maskable-512.png',
  './apple-touch-icon.png',
  'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/dist/umd/supabase.js'
];

self.addEventListener('install', function(e){
  e.waitUntil(
    caches.open(VERSION).then(function(c){
      // One bad entry must not fail the whole install.
      return Promise.all(SHELL.map(function(u){
        return c.add(new Request(u, {cache: 'reload'})).catch(function(){});
      }));
    }).then(function(){ return self.skipWaiting(); })
  );
});

self.addEventListener('activate', function(e){
  e.waitUntil(
    caches.keys().then(function(keys){
      return Promise.all(keys.map(function(k){
        return k === VERSION ? null : caches.delete(k);
      }));
    }).then(function(){ return self.clients.claim(); })
  );
});

function cacheFirst(req){
  return caches.match(req).then(function(hit){
    if (hit) return hit;
    return fetch(req).then(function(res){
      if (res && (res.ok || res.type === 'opaque')){
        var copy = res.clone();
        caches.open(VERSION).then(function(c){ c.put(req, copy); });
      }
      return res;
    });
  });
}

self.addEventListener('fetch', function(e){
  var req = e.request;
  if (req.method !== 'GET') return;

  var url;
  try { url = new URL(req.url); } catch(err){ return; }

  // Never cache the database or auth. Stale data here would be wrong, and a
  // cached token would be a liability.
  if (url.hostname === SUPABASE_HOST) return;

  // The page itself: prefer the network so deploys land, fall back to cache.
  if (req.mode === 'navigate'){
    e.respondWith(
      fetch(req).then(function(res){
        var copy = res.clone();
        caches.open(VERSION).then(function(c){ c.put('./index.html', copy); });
        return res;
      }).catch(function(){
        return caches.match('./index.html').then(function(hit){
          return hit || caches.match('./');
        });
      })
    );
    return;
  }

  // Our own files, the sign-in library and the fonts: cache first.
  if (url.origin === self.location.origin ||
      url.hostname === 'cdn.jsdelivr.net' ||
      url.hostname === 'fonts.googleapis.com' ||
      url.hostname === 'fonts.gstatic.com'){
    e.respondWith(cacheFirst(req));
  }
});
