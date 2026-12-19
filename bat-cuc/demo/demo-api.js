// Bản demo giao diện "Giải mã vận mệnh": giả lập máy chủ ngay trong trình duyệt.
// Dùng đúng bộ máy giải mã (engine.js) và đúng quy tắc hạn mức của worker thật;
// dữ liệu chỉ lưu trong localStorage của trình duyệt này. Không có tiền thật nào được nhận.
(function () {
  "use strict";
  const E = window.GMVM_ENGINE;
  const CH = { giaQue: 50000, giaVip: 299000, vipNgay: 30, vipGomP4: true, nganHang: "MBBank", soTk: "0000000000", tenTk: "VOCAI (DEMO)" };
  const NGAY = 86400000, DON_MS = 15 * 60000, KHOA = "gmvm.demo.db";

  const moi = () => ({ nguoi: {}, phien: {}, don: {} });
  let db;
  try { db = JSON.parse(localStorage.getItem(KHOA)) || moi(); } catch { db = moi(); }
  const luu = () => { try { localStorage.setItem(KHOA, JSON.stringify(db)); } catch { /* bộ nhớ đầy hoặc bị chặn */ } };

  class LoiApi extends Error { constructor(st, msg, them) { super(msg); this.st = st; this.them = them; } }
  const tra = (data, st = 200) => new Response(JSON.stringify(data), { status: st, headers: { "content-type": "application/json; charset=utf-8" } });
  const ngauNhien = (n, chu) => Array.from(crypto.getRandomValues(new Uint8Array(n)), (b) => chu[b % chu.length]).join("");

  function chuanTaiKhoan(v) {
    const s = String(v || "").trim();
    if (s.includes("@")) {
      const e = s.toLowerCase();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e)) throw new LoiApi(400, "Email không hợp lệ.");
      return e;
    }
    let so = s.replace(/[\s.\-()]/g, "");
    if (so.startsWith("+84")) so = "0" + so.slice(3);
    if (!/^0\d{9}$/.test(so)) throw new LoiApi(400, "Nhập số điện thoại 10 số (ví dụ 0913764994) hoặc email.");
    return so;
  }
  const vip = (nd) => nd.vipDen > Date.now();
  const trangThai = (nd) => ({ taiKhoan: nd.taiKhoan, ten: nd.ten, mienPhiP4: !nd.freeDung, luotQue: nd.luotQue, vip: vip(nd), vipDen: nd.vipDen || 0, vipGomP4: CH.vipGomP4 });

  function taoPhien(tk) { const t = ngauNhien(64, "0123456789abcdef"); db.phien[t] = tk; luu(); return t; }
  function nguoi(h, bat = true) {
    const m = /^Bearer\s+([a-f0-9]{64})$/i.exec(h.get("authorization") || "");
    const nd = m && db.nguoi[db.phien[m[1]]];
    if (!nd && bat) throw new LoiApi(401, "Vui lòng đăng nhập để tiếp tục.", { can: "dang-nhap" });
    return nd || null;
  }

  function truLuot(nd, phan) {
    const gia = CH.giaQue.toLocaleString("vi-VN");
    const truQue = () => (nd.luotQue > 0 ? (nd.luotQue--, true) : false);
    if (phan === 4) {
      if (vip(nd) && CH.vipGomP4) return "vip";
      if (!nd.freeDung) { nd.freeDung = true; return "mien-phi"; }
      if (truQue()) return "que";
      throw new LoiApi(402, `Bạn đã dùng hết lượt hỏi miễn phí. Vượt giới hạn: mỗi lượt tiếp theo ${gia}đ / quẻ.`, { can: "que", phan, vuotGioiHan: true });
    }
    if (!vip(nd)) {
      throw new LoiApi(402, phan === 5 ? "Phần 5 dành cho thành viên VIP. Mua gói VIP để mở khóa."
        : "Phần này dành cho thành viên VIP, mỗi lượt hỏi thanh toán theo quẻ. Mua gói VIP để mở khóa.", { can: "vip", phan });
    }
    if (phan === 5) return "vip";
    if (truQue()) return "que";
    throw new LoiApi(402, `Mỗi lượt hỏi phần này thanh toán ${gia}đ / quẻ.`, { can: "que", phan });
  }

  // Ảnh QR minh họa (không phải mã chuyển khoản thật): khung SVG có nhãn DEMO.
  function qrDemo(d) {
    let o = "";
    const hat = ngauNhien(441, "01");
    for (let y = 0; y < 21; y++) for (let x = 0; x < 21; x++) {
      const goc = (x < 7 && y < 7) || (x > 13 && y < 7) || (x < 7 && y > 13);
      if (goc || hat[y * 21 + x] === "1") o += `<rect x="${x}" y="${y}" width="1" height="1"/>`;
    }
    const mat = (x, y) => `<rect x="${x}" y="${y}" width="7" height="7" fill="#000"/><rect x="${x + 1}" y="${y + 1}" width="5" height="5" fill="#fff"/><rect x="${x + 2}" y="${y + 2}" width="3" height="3" fill="#000"/>`;
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-2 -2 25 25" shape-rendering="crispEdges"><rect x="-2" y="-2" width="25" height="25" fill="#fff"/><g fill="#000">${o}</g>${mat(0, 0)}${mat(14, 0)}${mat(0, 14)}<rect x="5" y="8.6" width="11" height="3.8" rx=".6" fill="#b4232a"/><text x="10.5" y="11.5" font-family="Arial" font-weight="700" font-size="3" fill="#fff" text-anchor="middle">DEMO</text></svg>`;
    return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg) + "#" + d.ma;
  }
  const moTaDon = (d) => ({ ma: d.ma, loai: d.loai, soTien: d.soTien, trangThai: d.trangThai, hetHan: d.taoLuc + DON_MS,
    nganHang: CH.nganHang, soTk: CH.soTk, tenTk: CH.tenTk, noiDung: d.ma, qr: qrDemo(d) });

  function congDon(ma) {
    const d = db.don[ma];
    if (!d || d.trangThai !== "cho") return;
    const nd = db.nguoi[d.taiKhoan];
    d.trangThai = "da-tt";
    if (d.loai === "vip") nd.vipDen = Math.max(Date.now(), nd.vipDen || 0) + CH.vipNgay * NGAY;
    else nd.luotQue++;
    luu();
  }

  async function xuLy(duong, p, h, body) {
    const b = body ? JSON.parse(body) : {};
    if (duong === "cau-hinh" && p === "GET") {
      const ds = Object.entries(E.CHUYEN_DE).map(([ma, c]) => ({ ma, ...c }));
      return tra({ giaQue: CH.giaQue, giaVip: CH.giaVip, vipNgay: CH.vipNgay, vipGomP4: CH.vipGomP4, chuyenDe: ds });
    }
    if (duong === "dang-ky" && p === "POST") {
      const tk = chuanTaiKhoan(b.taiKhoan);
      if (String(b.matKhau || "").length < 6) throw new LoiApi(400, "Mật khẩu cần từ 6 đến 100 ký tự.");
      if (db.nguoi[tk]) throw new LoiApi(409, "Tài khoản này đã được đăng ký. Hãy đăng nhập.");
      db.nguoi[tk] = { taiKhoan: tk, ten: String(b.ten || "").trim().slice(0, 60), mk: String(b.matKhau), freeDung: false, luotQue: 0, vipDen: 0 };
      return tra({ token: taoPhien(tk), toi: trangThai(db.nguoi[tk]) });
    }
    if (duong === "dang-nhap" && p === "POST") {
      let tk; try { tk = chuanTaiKhoan(b.taiKhoan); } catch { throw new LoiApi(401, "Sai tài khoản hoặc mật khẩu."); }
      const nd = db.nguoi[tk];
      if (!nd || nd.mk !== String(b.matKhau || "")) throw new LoiApi(401, "Sai tài khoản hoặc mật khẩu.");
      return tra({ token: taoPhien(tk), toi: trangThai(nd) });
    }
    if (duong === "dang-xuat" && p === "POST") {
      const m = /^Bearer\s+(\S+)$/.exec(h.get("authorization") || "");
      if (m) { delete db.phien[m[1]]; luu(); }
      return tra({ ok: true });
    }
    if (duong === "toi" && p === "GET") return tra({ toi: trangThai(nguoi(h)) });
    if (duong === "luan" && p === "POST") {
      const nd = nguoi(h);
      const cd = E.CHUYEN_DE[b.chuyenDe];
      if (!cd) throw new LoiApi(400, "Chuyên đề không tồn tại.");
      let bai;
      try { bai = E.luan(b.chuyenDe, b.duLieu, new Date()); } catch (e) {
        if (e instanceof E.LoiDuLieu) throw new LoiApi(400, e.message);
        throw e;
      }
      const cach = truLuot(nd, cd.phan);
      luu();
      return tra({ bai, cachTinh: cach, toi: trangThai(nd) });
    }
    if (duong === "don" && p === "POST") {
      const nd = nguoi(h);
      const loai = b.loai === "vip" ? "vip" : b.loai === "que" ? "que" : null;
      if (!loai) throw new LoiApi(400, "Loại đơn không hợp lệ.");
      const cu = Object.values(db.don).find((d) => d.taiKhoan === nd.taiKhoan && d.loai === loai && d.trangThai === "cho" && d.taoLuc > Date.now() - DON_MS + 60000);
      if (cu) return tra(moTaDon(cu));
      const d = { ma: "BCLS" + ngauNhien(6, "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"), taiKhoan: nd.taiKhoan, loai,
        soTien: loai === "vip" ? CH.giaVip : CH.giaQue, trangThai: "cho", taoLuc: Date.now() };
      db.don[d.ma] = d; luu();
      return tra(moTaDon(d));
    }
    const m = /^don\/(BCLS[A-Z0-9]{6})$/.exec(duong);
    if (m && p === "GET") {
      const nd = nguoi(h);
      const d = db.don[m[1]];
      if (!d || d.taiKhoan !== nd.taiKhoan) throw new LoiApi(404, "Không tìm thấy đơn.");
      const ra = moTaDon(d);
      if (d.trangThai === "da-tt") ra.toi = trangThai(nd);
      return tra(ra);
    }
    return tra({ loi: "Không tìm thấy." }, 404);
  }

  const fetchGoc = window.fetch.bind(window);
  window.fetch = async function (url, opt = {}) {
    const s = String(url);
    if (!s.startsWith("api/")) return fetchGoc(url, opt);
    await new Promise((r) => setTimeout(r, 180)); // giả độ trễ mạng
    try {
      return await xuLy(s.slice(4), (opt.method || "GET").toUpperCase(), new Headers(opt.headers || {}), opt.body);
    } catch (e) {
      if (e instanceof LoiApi) return tra({ loi: e.message, ...(e.them || {}) }, e.st);
      console.error(e);
      return tra({ loi: "Máy chủ gặp lỗi, vui lòng thử lại." }, 500);
    }
  };

  // Nút mô phỏng SePay báo đã nhận tiền (chỉ có trong bản demo).
  document.addEventListener("gmvm:don", (ev) => {
    const d = ev.detail, khung = document.getElementById("khungDemo");
    if (!khung) return;
    khung.innerHTML = "";
    const nut = document.createElement("button");
    nut.type = "button";
    nut.className = "btn btn-outline btn-warning btn-block btn-sm";
    nut.textContent = "Mô phỏng chuyển khoản thành công (demo)";
    nut.addEventListener("click", () => { congDon(d.ma); nut.disabled = true; nut.textContent = "Đã giả lập SePay báo có tiền…"; });
    const ghi = document.createElement("p");
    ghi.className = "ghi-demo";
    ghi.textContent = "Bản demo: mã QR chỉ để minh họa, không chuyển khoản thật.";
    khung.append(nut, ghi);
  });

  // Nút xóa dữ liệu demo để thử lại từ đầu (lượt miễn phí, VIP…).
  window.addEventListener("DOMContentLoaded", () => {
    const thanh = document.createElement("div");
    thanh.className = "dai-demo";
    thanh.innerHTML = '<span>BẢN DEMO GIAO DIỆN · máy chủ giả lập</span><button type="button">Làm lại từ đầu</button>';
    thanh.querySelector("button").addEventListener("click", () => {
      localStorage.removeItem(KHOA);
      try { localStorage.removeItem("bcls.token"); sessionStorage.clear(); } catch { /* bỏ qua */ }
      location.hash = "#trang-chu";
      location.reload();
    });
    document.body.prepend(thanh);
  });
})();
