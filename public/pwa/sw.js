// © 2026 Trận Pháp Kỳ Môn. Bảo lưu mọi quyền — xem tệp LICENSE.
// Bộ nhớ đệm cho web app: mở được khi không có mạng, tự lấy bản mới khi có mạng.
// build.py thay chỗ giữ chỗ phiên bản bên dưới bằng mã băm của index.html, nên mỗi lần dựng lại là một bộ nhớ đệm mới.
var PHIEN_BAN = 'kymon-{{phien-ban}}';
var VO_APP = ['./', 'manifest.webmanifest', 'img/logo.png', 'img/son-thuy.jpg', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/apple-touch-icon.png'];

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(PHIEN_BAN).then(function (c) { return c.addAll(VO_APP); }).then(function () { return self.skipWaiting(); }));
});

self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k !== PHIEN_BAN; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;
  var url = new URL(req.url);
  // Trang chính: lấy từ mạng trước để luôn có bản mới; mất mạng thì dùng bản đã lưu.
  if (req.mode === 'navigate') {
    e.respondWith(fetch(req).then(function (res) {
      var copy = res.clone();
      caches.open(PHIEN_BAN).then(function (c) { c.put('./', copy); });
      return res;
    }).catch(function () { return caches.match('./'); }));
    return;
  }
  // Tệp của trang và phông chữ Google: dùng bản đã lưu, đồng thời cập nhật ngầm.
  var cungNguon = url.origin === self.location.origin;
  var phongChu = url.host === 'fonts.googleapis.com' || url.host === 'fonts.gstatic.com';
  if (!cungNguon && !phongChu) return;
  e.respondWith(caches.open(PHIEN_BAN).then(function (c) {
    return c.match(req).then(function (cached) {
      var moi = fetch(req).then(function (res) {
        if (res.ok || res.type === 'opaque') c.put(req, res.clone());
        return res;
      }).catch(function () { return cached; });
      return cached || moi;
    });
  }));
});
