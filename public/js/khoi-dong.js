// © 2026 Trận Pháp Kỳ Môn. Bảo lưu mọi quyền — xem tệp LICENSE.
// Chạy sau cùng, khi mọi tệp giao diện đã nạp xong.
// Initial page (supports deep links like #/tra-cuu and the browser back button)
showPage(parseHash());

// Web app: chỉ đăng ký bộ nhớ đệm khi trang chạy trên mạng (https) hoặc localhost,
// không chạy khi mở thẳng tệp index.html trên máy.
if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
  window.addEventListener('load', function () {
    navigator.serviceWorker.register('sw.js').catch(function () {});
  });
}

// Gợi ý cài web app lên màn hình chính, hiện tới khi người dùng cài hoặc bấm đóng.
//   iPhone/iPad (Safari): hướng dẫn bấm Chia sẻ → Thêm vào Màn hình chính (Apple không cho nút cài tự động).
//   Android (Chrome, Edge, Samsung Internet): nút "Cài đặt" gọi hộp thoại cài của trình duyệt.
(function () {
  var bar = document.getElementById('caiApp');
  if (!bar || location.protocol === 'file:') return;
  var KHOA = 'kymon-an-goi-y-cai';
  var daCai = window.navigator.standalone === true || (window.matchMedia && matchMedia('(display-mode: standalone)').matches);
  var daDong = false;
  try { daDong = localStorage.getItem(KHOA) === '1'; } catch (e) {}
  if (daCai || daDong) return;
  function an(nho) {
    bar.hidden = true;
    if (nho) { try { localStorage.setItem(KHOA, '1'); } catch (e) {} }
  }
  document.getElementById('caiAppDong').addEventListener('click', function () { an(true); });

  var ua = navigator.userAgent;
  var iOS = /iPhone|iPad|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  if (iOS) {
    var safari = /Safari/.test(ua) && !/CriOS|FxiOS|EdgiOS/.test(ua);
    if (!safari) document.getElementById('caiAppChu').innerHTML = 'Mở trang này bằng <strong>Safari</strong> để cài lên màn hình chính iPhone.';
    bar.hidden = false;
    return;
  }
  var loiMoi = null;
  window.addEventListener('beforeinstallprompt', function (e) {
    e.preventDefault();
    loiMoi = e;
    document.getElementById('caiAppChu').textContent = 'Cài Trận Pháp Kỳ Môn lên màn hình chính để mở nhanh như một ứng dụng.';
    document.getElementById('caiAppNut').hidden = false;
    bar.hidden = false;
  });
  document.getElementById('caiAppNut').addEventListener('click', function () {
    if (!loiMoi) return;
    loiMoi.prompt();
    loiMoi.userChoice.then(function (kq) { if (kq.outcome === 'accepted') an(true); loiMoi = null; });
  });
  window.addEventListener('appinstalled', function () { an(true); });
})();
