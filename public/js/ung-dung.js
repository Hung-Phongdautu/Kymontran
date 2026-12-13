// © 2026 Trận Pháp Kỳ Môn. Bảo lưu mọi quyền — xem tệp LICENSE.
// ===== Khung ứng dụng (màn hình điện thoại và khi cài lên màn hình chính) =====
// Trên màn hình hẹp, trang hiện như một ứng dụng nhiều tầng thay vì một trang giới thiệu dài:
//   thanh tiêu đề (nút Quay lại khi đang ở màn hình con) + thanh tab 5 mục ở đáy màn hình:
//   Trang chủ · Lập trận · LUẬN (nút lớn ở giữa) · Lịch sử · Bài học. Cá nhân mở từ ảnh đại diện góc trái.
// CSS quyết định khi nào khung ứng dụng hiện (style.css, mục "Khung ứng dụng");
// tệp này chỉ cập nhật tiêu đề, tab đang chọn, Trang chủ, chủ đề Luận quẻ và Lịch sử quẻ.
// Dùng các hàm của app.js: tuyChon, cast, mode, KyMon, CUNG, CHI, cc, DOOR_NATURE, pad2.

var APP_TAB_TEN = { home: 'Trang chủ', hoi: 'Luận quẻ', ban: 'Lập trận', lich: 'Lịch sử', hoc: 'Bài học', toi: 'Cá nhân' };
var APP_MAN_CON = { 'ca-nhan': ['Cá nhân', '#/home'], 'huong-dan': ['Hướng dẫn', '#/ca-nhan'], 'bang-gia': ['Bảng giá', '#/ca-nhan'],
  'dang-ky': ['Đăng ký gói', '#/ca-nhan'], 'faq': ['Giới thiệu', '#/ca-nhan'] };
var appVe = '#/home';

function tabCuaTrang(st) {
  if (st.route === 'home') return 'home';
  if (st.route === 'tra-cuu') return mode === 'lapban' ? 'ban' : 'hoi';
  if (st.route === 'kien-thuc') return 'hoc';
  if (st.route === 'lich-su') return 'lich';
  return 'toi';
}

function capNhatKhungApp(st) {
  st = st || parseHash();
  var tab = tabCuaTrang(st), con = APP_MAN_CON[st.route], tieuDe = APP_TAB_TEN[tab];
  appVe = '';
  if (con) { tieuDe = con[0]; appVe = con[1]; }
  else if (st.route === 'kien-thuc' && st.section) { appVe = '#/kien-thuc'; }
  document.body.setAttribute('data-tab', tab);
  document.getElementById('appTitle').textContent = tieuDe;
  document.getElementById('appBack').hidden = !appVe;
  document.querySelectorAll('#tabBar [data-tab]').forEach(function (a) {
    var on = a.getAttribute('data-tab') === tab;
    a.classList.toggle('active', on);
    if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
  });
  veDongHo();
  if (st.route === 'home') veHomNay(false);
  if (st.route === 'lich-su') veNhatKy();
}

document.getElementById('appBack').addEventListener('click', function () { if (appVe) location.hash = appVe; });
// Đổi chế độ bằng các nút Dự đoán / Chọn ngày / Lập bàn trong trang Tra Cứu: cập nhật tab theo.
document.querySelectorAll('.tabs .tab[data-mode]').forEach(function (b) {
  b.addEventListener('click', function () { capNhatKhungApp(); });
});

// ===== Màn hình Hôm nay =====
var homNayLuc = 0;
function chuoiGio(g, h) { return g.y + '-' + pad2(g.m) + '-' + pad2(g.d) + 'T' + pad2(h) + ':00'; }
function tinhChat(mon) { return DOOR_NATURE[mon] || 'trung'; }
// Hành của Bát Môn, để xét Môn bức (Môn khắc cung mà nó tới).
var HANH_MON = { 'Hưu Môn': 'Thủy', 'Sinh Môn': 'Thổ', 'Thương Môn': 'Mộc', 'Đỗ Môn': 'Mộc', 'Cảnh Môn': 'Hỏa', 'Tử Môn': 'Thổ', 'Kinh Môn': 'Kim', 'Khai Môn': 'Kim' };
var KHAC = { 'Mộc': 'Thổ', 'Thổ': 'Thủy', 'Thủy': 'Hỏa', 'Hỏa': 'Kim', 'Kim': 'Mộc' };
// Xếp loại một giờ theo Trực Sử (Môn quản giờ): Môn cát tới cung không Không Vong, không bị Môn bức là giờ thuận;
// Môn hung là giờ kém; còn lại (Môn trung tính, hoặc Môn cát nhưng gặp Không Vong / Môn bức) là trung bình.
function xepGio(b) {
  var cung = b.cungDenTS, chat = tinhChat(b.trucSu);
  var kv = b.khongVong.cung.indexOf(cung) >= 0;
  var buc = cung !== 5 && KHAC[HANH_MON[b.trucSu]] === CUNG[cung].hanh;
  var ghi = kv ? 'KV' : (buc ? 'bức' : '');
  if (chat === 'cat') return { loai: kv || buc ? 'trung' : 'cat', ghi: ghi };
  return { loai: chat, ghi: ghi };
}

function veHomNay(epBuoc) {
  var bayGio = Date.now();
  if (!epBuoc && bayGio - homNayLuc < 5 * 60000) return;
  homNayLuc = bayGio;
  var tc = tuyChon(), g = KyMon.gioDongHo(bayGio, tc.muiGio);
  var b = KyMon.lapTran(new Date(bayGio), tc), tt = b.tuTru;
  var tsChat = xepGio(b).loai;
  document.getElementById('hnTruGio').textContent = cc(tt.gio);
  document.getElementById('hnTruNgay').textContent = cc(tt.ngay);
  document.getElementById('hnTruThang').textContent = cc(tt.thang);
  document.getElementById('hnTruNam').textContent = cc(tt.nam);
  document.getElementById('hnNgay').textContent = 'Tiết ' + b.tenTiet + ' · ' + (b.duong ? 'Dương' : 'Âm') + ' ' + b.cuc + ' cục';
  document.getElementById('hnTieuDe').textContent = 'Giờ ' + CHI[b.chiGio] + ' · ' + (tsChat === 'cat' ? 'thuận' : tsChat === 'hung' ? 'thận trọng' : 'trung bình');
  var hnThay = document.querySelector('.hn-thay'); if (hnThay) hnThay.setAttribute('data-chat', tsChat);
  document.getElementById('hnTomTat').textContent = 'Trực Phù ' + b.trucPhu + ' · Trực Sử ' + b.trucSu + ' tới cung ' + CUNG[b.cungDenTS].ten + '. Bấm vào Thầy để hỏi việc.';
  document.getElementById('hnCuc').textContent = (b.duong ? 'Dương' : 'Âm') + ' ' + b.cuc + ' cục · giờ ' + cc(tt.gio);

  // 12 giờ trong ngày: lấy giữa mỗi giờ (0h, 2h, … 22h), xét Môn của Trực Sử.
  var gio = document.getElementById('hnGio'); gio.innerHTML = '';
  for (var h = 0; h < 24; h += 2) {
    var ms = KyMon.thoiDiemTuGioDongHo(g.y, g.m, g.d, h, 0, tc.muiGio);
    var bh = KyMon.lapTran(new Date(ms), tc), xg = xepGio(bh), chat = xg.loai;
    var dangLa = bh.chiGio === b.chiGio;
    var nut = document.createElement('button');
    nut.type = 'button';
    nut.className = 'hn-gio-o ' + chat + (dangLa ? ' now' : '');
    nut.setAttribute('aria-label', 'Giờ ' + CHI[bh.chiGio] + ', Trực Sử ' + bh.trucSu + ' tới cung ' + CUNG[bh.cungDenTS].ten + (xg.ghi ? ', ' + xg.ghi : ''));
    nut.innerHTML = '<b>' + CHI[bh.chiGio] + '</b><span>' + pad2((h + 23) % 24) + '–' + pad2(h + 1) + 'h</span><i>' + bh.trucSu.replace(' Môn', '') + (xg.ghi ? ' · ' + xg.ghi : '') + '</i>';
    nut.addEventListener('click', (function (gioLap) {
      return function () { moBanTai(gioLap); };
    })(chuoiGio(g, h)));
    gio.appendChild(nut);
  }

  // Bàn 9 cung rút gọn của giờ hiện tại.
  var ban = document.getElementById('hnBan'); ban.innerHTML = '';
  var tot = [], tranh = [];
  [4, 9, 2, 3, 5, 7, 8, 1, 6].forEach(function (p) {
    var mon = b.mon[p] || '', chat = p === 5 ? 'trung' : tinhChat(mon), kv = b.khongVong.cung.indexOf(p) >= 0;
    var t = b.thien[p], tinh = t ? t.tinh[0] : '';
    if (p !== 5 && !kv && chat === 'cat') tot.push(CUNG[p].huong);
    if (p !== 5 && chat === 'hung') tranh.push(CUNG[p].huong);
    var a = document.createElement('a');
    a.className = 'hn-cung ' + chat + (kv ? ' kv' : '');
    a.href = '#/tra-cuu/cong-cu?mode=lapban&cung=' + p;
    a.innerHTML = '<small>' + CUNG[p].ten + ' ' + p + '</small><b>' + (p === 5 ? 'Trung cung' : mon.replace(' Môn', '')) + '</b><span>' + (tinh || '') + (kv ? ' · KV' : '') + '</span>';
    ban.appendChild(a);
  });
  document.getElementById('hnHuong').textContent = (tot.length ? 'Hướng thuận giờ này: ' + tot.join(', ') + '. ' : 'Giờ này chưa có hướng gặp Môn cát ngoài Không Vong. ') +
    (tranh.length ? 'Nên tránh: ' + tranh.join(', ') + '.' : '');
}

// Đồng hồ: giờ phút hiện tại, ngày dương lịch và số ngày trên nút lịch ở thanh tiêu đề.
// Sang giờ Can Chi mới thì lập lại Trang chủ.
var dongHoGio = -1;
function veDongHo() {
  var tc = tuyChon(), g = KyMon.gioDongHo(Date.now(), tc.muiGio);
  document.getElementById('appNgay').textContent = g.d;
  document.getElementById('hnDongHo').textContent = pad2(g.h) + ':' + pad2(g.mi);
  document.getElementById('hnDl').textContent = pad2(g.d);
  document.getElementById('hnTl').textContent = pad2(g.m);
  document.getElementById('hnNl').textContent = g.y;
  var gioChi = Math.floor(((g.h + 1) % 24) / 2);
  if (dongHoGio >= 0 && gioChi !== dongHoGio && parseHash().route === 'home') veHomNay(true);
  dongHoGio = gioChi;
}
setInterval(veDongHo, 20000);

// ===== Luận quẻ: chủ đề hỏi =====
// Mỗi chủ đề chọn sẵn lĩnh vực (Dụng thần) và gợi ý câu hỏi mẫu.
var LUAN_CHU_DE = [
  ['💼', 'Công việc', 'Công danh', 'Tháng này con có nên xin chuyển sang vị trí mới không?'],
  ['❤', 'Tình cảm', 'Hôn nhân', 'Mối quan hệ hiện tại của con có tiến triển tốt không?'],
  ['💰', 'Tài lộc', 'Tài vận', 'Khoản đầu tư con đang tính có nên xuống tiền tuần này không?'],
  ['🏪', 'Kinh doanh', 'Kinh doanh', 'Hợp đồng với đối tác mới có nên ký trong tuần này không?'],
  ['🩺', 'Sức khỏe', 'Bệnh tật', 'Đợt điều trị này của con có tiến triển tốt không?'],
  ['🏠', 'Nhà cửa', 'Gia trạch', 'Con có nên mua căn nhà đang xem trong tháng này không?'],
  ['⚖', 'Pháp lý', 'Pháp lý', 'Vụ việc con đang theo có kết quả có lợi không?'],
  ['🔎', 'Tìm đồ', 'Thất vật', 'Món đồ con vừa mất có tìm lại được không, ở hướng nào?'],
  ['✈', 'Đi xa', 'Xuất hành', 'Chuyến đi sắp tới của con có thuận lợi không?'],
  ['📚', 'Học thi', 'Học tập', 'Kỳ thi sắp tới của con có đạt kết quả như mong muốn không?']
];
(function veChuDe() {
  var hop = document.getElementById('luanChuDe');
  if (!hop) return;
  var chon = document.getElementById('fField'), hoi = document.getElementById('fQ');
  function danhDau() {
    hop.querySelectorAll('button').forEach(function (n) { n.classList.toggle('on', n.getAttribute('data-lv') === chon.value); });
  }
  LUAN_CHU_DE.forEach(function (c) {
    var n = document.createElement('button');
    n.type = 'button';
    n.setAttribute('data-lv', c[2]);
    n.innerHTML = '<span>' + c[0] + '</span>' + c[1];
    n.addEventListener('click', function () {
      chon.value = c[2];
      chon.dispatchEvent(new Event('change', { bubbles: true }));
      hoi.placeholder = 'Ví dụ: ' + c[3];
      danhDau();
      hoi.focus({ preventScroll: true });
    });
    hop.appendChild(n);
  });
  chon.addEventListener('change', danhDau);
  window.addEventListener('hashchange', function () { setTimeout(danhDau, 0); });
  danhDau();
})();

function moBanTai(gioLap) {
  document.getElementById('fTime').value = gioLap;
  location.hash = '#/tra-cuu/cong-cu?mode=lapban';
  setTimeout(function () { cast(true); }, 0);
}

// ===== Nhật ký quẻ: lưu trên máy, tối đa 50 quẻ gần nhất =====
var NHAT_KY = 'kymon.nhatKy';
function docNhatKy() { try { return JSON.parse(localStorage.getItem(NHAT_KY) || '[]'); } catch (e) { return []; } }
function thoat(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

document.getElementById('btnCast').addEventListener('click', function () {
  // Chạy sau cast() của app.js (đăng ký trước), nên tiêu đề kết quả đã có.
  var ds = docNhatKy();
  ds.unshift({ luc: Date.now(), cheDo: mode, tieuDe: document.getElementById('castTitle').textContent,
    gio: document.getElementById('fTime').value, linhVuc: document.getElementById('fField').value,
    hoi: document.getElementById('fQ').value.trim().slice(0, 500) });
  try { localStorage.setItem(NHAT_KY, JSON.stringify(ds.slice(0, 50))); } catch (e) {}
});

function veNhatKy() {
  var ds = docNhatKy(), hop = document.getElementById('cnNhatKy');
  if (!ds.length) return;
  hop.innerHTML = '';
  ds.forEach(function (q) {
    var a = document.createElement('button');
    a.type = 'button';
    a.className = 'cn-que';
    a.innerHTML = '<b>' + thoat(q.tieuDe || 'Quẻ') + '</b><span>' + thoat((q.gio || '').replace('T', ' lúc ')) + '</span>' +
      (q.hoi ? '<em>“' + thoat(q.hoi) + '”</em>' : '');
    a.addEventListener('click', function () {
      document.getElementById('fTime').value = q.gio;
      document.getElementById('fQ').value = q.hoi || '';
      location.hash = '#/tra-cuu/cong-cu?mode=' + (q.cheDo || 'lapban') + '&linhvuc=' + encodeURIComponent(q.linhVuc || '');
      setTimeout(function () { cast(true); }, 0);
    });
    hop.appendChild(a);
  });
  var xoa = document.createElement('button');
  xoa.type = 'button'; xoa.className = 'btn btn-ghost cn-xoa'; xoa.textContent = 'Xóa nhật ký trên máy này';
  xoa.addEventListener('click', function () {
    try { localStorage.removeItem(NHAT_KY); } catch (e) {}
    hop.innerHTML = '<p class="note">Đã xóa nhật ký.</p>';
  });
  hop.appendChild(xoa);
}
