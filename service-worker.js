const CACHE_NAME = "puzzle-game-v2";

const FILES_TO_CACHE = [

    "/Puzzle_Game/",
    "/Puzzle_Game/index.html",
    "/Puzzle_Game/style.css",
    "/Puzzle_Game/puzzle.js",
    "/Puzzle_Game/manifest.json",

    "/Puzzle_Game/favicon.ico",
    "/Puzzle_Game/icon-192.png",
    "/Puzzle_Game/icon-512.png"

];

// Install
self.addEventListener("install", event => {

    event.waitUntil(

        caches
            .open(CACHE_NAME)
            .then(cache => cache.addAll(FILES_TO_CACHE))

    );

    self.skipWaiting();

});

// Fetch
self.addEventListener("fetch", event => {

    event.respondWith(

        caches.match(event.request)
            .then(response => {

                return response || fetch(event.request);

            })

    );

});

// Activate
self.addEventListener("activate", event => {

    event.waitUntil(

        caches.keys().then(keys =>

            Promise.all(

                keys.map(key => {

                    if (key !== CACHE_NAME) {

                        return caches.delete(key);

                    }

                })

            )

        )

    );

    self.clients.claim();

});