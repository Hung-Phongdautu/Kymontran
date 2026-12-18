// Service worker của Giải mã vận mệnh: giữ khung trang để mở nhanh và mở được khi mạng chập chờn.
// Không bao giờ lưu API (api/…): bài giải mã, tài khoản và thanh toán luôn lấy trực tiếp từ máy chủ.
const BO_NHO = "gmvm-v1";
const KHUNG = ["./", "app.css", "app.js", "manifest.webmanifest", "icon.svg", "icon-192.png"];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(BO_NHO).then((c) => c.addAll(KHUNG)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys()
    .then((ds) => Promise.all(ds.filter((k) => k !== BO_NHO).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener("fetch", (e) => {
  const req = e.request;
  const url = new URL(req.url);
  if (req.method !== "GET" || url.origin !== self.location.origin || url.pathname.includes("/api/")) return;
  // Mạng trước, bộ nhớ sau: luôn có bản mới nhất khi có mạng.
  e.respondWith(fetch(req).then((res) => {
    if (res.ok) { const ban = res.clone(); caches.open(BO_NHO).then((c) => c.put(req, ban)); }
    return res;
  }).catch(() => caches.match(req).then((r) => r || caches.match("./"))));
});
