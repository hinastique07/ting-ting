// Giúp game mở được khi mất mạng: có mạng thì lấy bản mới, mất mạng thì dùng bản đã lưu.
const CACHE = "ting-ting";
const FILES = ["./", "index.html", "style.css", "three.min.js", "content.js", "hai.js", "history.js", "cases.js", "rules.js", "sound.js", "faces.js", "people.js", "dog.js", "lens.js", "scenery.js", "vehicles.js", "alley.js", "houses.js", "town.js", "skyline.js", "props.js", "rooms.js", "campus.js", "life.js", "street.js", "gags.js", "world.js", "shift.js", "lessons.js", "photos.js", "apps.js", "play.js", "guide.js", "fun.js", "toys.js", "game.js", "manifest.webmanifest", "icon-192.png", "icon-512.png", "hem.jpg"];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(FILES.map((file) => new Request(file, { cache: "reload" })))));
});

self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET") return;
  e.respondWith(
    fetch(e.request, { cache: "no-cache" }) // hỏi lại máy chủ từng file, để không bị lẫn file cũ với file mới sau mỗi lần cập nhật
      .then((res) => {
        if (res.ok) {
          const copy = res.clone();
          e.waitUntil(caches.open(CACHE).then((cache) => cache.put(e.request, copy)));
        }
        return res;
      })
      .catch(() => caches.match(e.request, { ignoreSearch: true }))
  );
});
