// © 2026 Vocai — Giải mã vận mệnh. Bảo lưu mọi quyền — xem tệp LICENSE ở gốc kho.
// Worker Giải mã vận mệnh của Vocai: phục vụ trang (bat-cuc/app) và API dưới tiền tố /giai-ma
// (tiền tố cũ /batcuc vẫn chạy).
//
//   POST /api/dang-ky     {taiKhoan, matKhau, ten}   → {token, toi}
//   POST /api/dang-nhap   {taiKhoan, matKhau}        → {token, toi}
//   POST /api/dang-xuat                              → {ok}
//   GET  /api/toi                                    → trạng thái tài khoản và hạn mức
//   GET  /api/cau-hinh                               → giá và danh mục chuyên đề (công khai)
//   POST /api/luan        {chuyenDe, duLieu}         → bài luận, hoặc 402 khi cần trả phí
//   POST /api/don         {loai: "que" | "vip"}      → đơn chuyển khoản + mã QR SePay
//   GET  /api/don/:ma                                → trạng thái đơn (trang hỏi lại mỗi vài giây)
//   POST /api/sepay                                  → webhook SePay báo có tiền vào
//
// Quy tắc lượt hỏi:
//   Phần 4: mỗi tài khoản 1 lượt miễn phí; từ lượt 2 trả 1 quẻ (GIA_QUE, mặc định 50.000đ).
//           Đang có VIP thì không giới hạn (tắt bằng VIP_GOM_P4 = "0").
//   Phần 5: cần gói VIP còn hạn.
//   Phần 6 và Phụ lục: cần VIP, và mỗi lượt hỏi trả 1 quẻ.
//
// Biến môi trường: GIA_QUE, GIA_VIP, VIP_NGAY, VIP_GOM_P4, SEPAY_BANK, SEPAY_ACC, SEPAY_ACC_NAME.
// Bí mật (wrangler secret put): SEPAY_API_KEY — đúng khóa đã khai trong cấu hình webhook SePay.
import { CHUYEN_DE, LoiDuLieu, luan } from "../lib/luan-so.js";

export const TIEN_TO = "/giai-ma";
const TIEN_TO_CU = ["/batcuc"];
const NGAY_MS = 86400000;
const PHIEN_MS = 30 * NGAY_MS;
const DON_MS = 15 * 60000;
const VONG_BAM = 100000;
const MA_DON = /BCLS[A-Z0-9]{6}/;

class LoiApi extends Error {
  constructor(trangThai, thongBao, them) { super(thongBao); this.trangThai = trangThai; this.them = them; }
}

export function cauHinh(env) {
  const so = (v, mac) => { const n = parseInt(v, 10); return Number.isFinite(n) && n > 0 ? n : mac; };
  return {
    giaQue: so(env.GIA_QUE, 50000),
    giaVip: so(env.GIA_VIP, 299000),
    vipNgay: so(env.VIP_NGAY, 30),
    vipGomP4: env.VIP_GOM_P4 !== "0",
    nganHang: env.SEPAY_BANK || "",
    soTk: env.SEPAY_ACC || "",
    tenTk: env.SEPAY_ACC_NAME || "",
  };
}

// ---------------------------------------------------------------- tiện ích

const json = (data, trangThai = 200) => new Response(JSON.stringify(data), {
  status: trangThai,
  headers: {
    "content-type": "application/json; charset=utf-8",
    "cache-control": "no-store",
    "x-content-type-options": "nosniff",
  },
});

async function docJson(req) {
  const t = await req.text();
  if (t.length > 20000) throw new LoiApi(413, "Dữ liệu quá lớn.");
  try { return t ? JSON.parse(t) : {}; } catch { throw new LoiApi(400, "Dữ liệu không đúng định dạng JSON."); }
}

const hex = (buf) => [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
const unhex = (s) => new Uint8Array(s.match(/../g).map((h) => parseInt(h, 16)));
const ngauNhien = (n) => crypto.getRandomValues(new Uint8Array(n));
const sha256 = async (s) => hex(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s)));

function bangNhau(a, b) {
  if (typeof a !== "string" || typeof b !== "string" || a.length !== b.length) return false;
  let d = 0;
  for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return d === 0;
}

async function pbkdf2(matKhau, muoi, vong) {
  const khoa = await crypto.subtle.importKey("raw", new TextEncoder().encode(matKhau), "PBKDF2", false, ["deriveBits"]);
  return hex(await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt: muoi, iterations: vong }, khoa, 256));
}

export async function bamMatKhau(matKhau) {
  const muoi = ngauNhien(16);
  return `pbkdf2$${VONG_BAM}$${hex(muoi)}$${await pbkdf2(matKhau, muoi, VONG_BAM)}`;
}

async function kiemMatKhau(matKhau, luu) {
  const [kieu, vong, muoi, bam] = String(luu).split("$");
  if (kieu !== "pbkdf2") return false;
  return bangNhau(await pbkdf2(matKhau, unhex(muoi), parseInt(vong, 10)), bam);
}

/** Số điện thoại Việt Nam (đưa về 0xxxxxxxxx) hoặc email (chữ thường). */
export function chuanTaiKhoan(v) {
  const s = String(v || "").trim();
  if (s.includes("@")) {
    const e = s.toLowerCase();
    if (e.length > 100 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e)) throw new LoiApi(400, "Email không hợp lệ.");
    return e;
  }
  let so = s.replace(/[\s.\-()]/g, "");
  if (so.startsWith("+84")) so = "0" + so.slice(3);
  else if (/^84\d{9}$/.test(so)) so = "0" + so.slice(2);
  if (!/^0\d{9}$/.test(so)) throw new LoiApi(400, "Nhập số điện thoại 10 số (ví dụ 0913764994) hoặc email.");
  return so;
}

function maDon() {
  const chu = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  return "BCLS" + [...ngauNhien(6)].map((b) => chu[b % chu.length]).join("");
}

export function linkQr(ch, soTien, noiDung) {
  const q = new URLSearchParams({ acc: ch.soTk, bank: ch.nganHang, amount: String(soTien), des: noiDung });
  return `https://qr.sepay.vn/img?${q}`;
}

// ---------------------------------------------------------------- tài khoản và phiên

async function taoPhien(env, nguoiId) {
  const token = hex(ngauNhien(32));
  const bay = Date.now();
  await env.DB.batch([
    env.DB.prepare("DELETE FROM phien WHERE nguoi_id = ? AND het_han < ?").bind(nguoiId, bay),
    env.DB.prepare("INSERT INTO phien (token_bam, nguoi_id, het_han) VALUES (?, ?, ?)").bind(await sha256(token), nguoiId, bay + PHIEN_MS),
  ]);
  return token;
}

async function nguoiDangNhap(req, env, batBuoc = true) {
  const m = /^Bearer\s+([a-f0-9]{64})$/i.exec(req.headers.get("authorization") || "");
  const nd = m && await env.DB.prepare(
    "SELECT n.* FROM phien p JOIN nguoi_dung n ON n.id = p.nguoi_id WHERE p.token_bam = ? AND p.het_han > ?",
  ).bind(await sha256(m[1].toLowerCase()), Date.now()).first();
  if (!nd && batBuoc) throw new LoiApi(401, "Vui lòng đăng nhập để tiếp tục.", { can: "dang-nhap" });
  return nd || null;
}

const vipConHan = (nd) => Number(nd.vip_den) > Date.now();

function trangThai(nd, ch) {
  return {
    taiKhoan: nd.tai_khoan,
    ten: nd.ten,
    mienPhiP4: !Number(nd.free_p4_dung),
    luotQue: Number(nd.luot_que),
    vip: vipConHan(nd),
    vipDen: Number(nd.vip_den) || 0,
    vipGomP4: ch.vipGomP4,
  };
}

async function dangKy(req, env, ch) {
  const b = await docJson(req);
  const tk = chuanTaiKhoan(b.taiKhoan);
  const mk = String(b.matKhau || "");
  if (mk.length < 6 || mk.length > 100) throw new LoiApi(400, "Mật khẩu cần từ 6 đến 100 ký tự.");
  const ten = String(b.ten || "").replace(/\s+/g, " ").trim().slice(0, 60);
  if (await env.DB.prepare("SELECT 1 FROM nguoi_dung WHERE tai_khoan = ?").bind(tk).first()) {
    throw new LoiApi(409, "Tài khoản này đã được đăng ký. Hãy đăng nhập.");
  }
  try {
    await env.DB.prepare("INSERT INTO nguoi_dung (tai_khoan, ten, mat_khau, tao_luc) VALUES (?, ?, ?, ?)")
      .bind(tk, ten, await bamMatKhau(mk), Date.now()).run();
  } catch {
    throw new LoiApi(409, "Tài khoản này đã được đăng ký. Hãy đăng nhập.");
  }
  const nd = await env.DB.prepare("SELECT * FROM nguoi_dung WHERE tai_khoan = ?").bind(tk).first();
  return json({ token: await taoPhien(env, nd.id), toi: trangThai(nd, ch) });
}

async function dangNhap(req, env, ch) {
  const b = await docJson(req);
  let tk;
  try { tk = chuanTaiKhoan(b.taiKhoan); } catch { throw new LoiApi(401, "Sai tài khoản hoặc mật khẩu."); }
  const nd = await env.DB.prepare("SELECT * FROM nguoi_dung WHERE tai_khoan = ?").bind(tk).first();
  if (!nd || !(await kiemMatKhau(String(b.matKhau || ""), nd.mat_khau))) throw new LoiApi(401, "Sai tài khoản hoặc mật khẩu.");
  return json({ token: await taoPhien(env, nd.id), toi: trangThai(nd, ch) });
}

async function dangXuat(req, env) {
  const m = /^Bearer\s+([a-f0-9]{64})$/i.exec(req.headers.get("authorization") || "");
  if (m) await env.DB.prepare("DELETE FROM phien WHERE token_bam = ?").bind(await sha256(m[1].toLowerCase())).run();
  return json({ ok: true });
}

// ---------------------------------------------------------------- luận giải và hạn mức

const doi = (r) => Number(r?.meta?.changes ?? r?.changes ?? 0) > 0;

/** Trừ quyền dùng cho một lượt hỏi; trả cách tính, hoặc ném 402 kèm việc cần làm. */
async function truLuot(env, ch, nd, phan) {
  const vip = vipConHan(nd);
  const truQue = async () => doi(await env.DB.prepare(
    "UPDATE nguoi_dung SET luot_que = luot_que - 1 WHERE id = ? AND luot_que > 0").bind(nd.id).run());
  const gia = ch.giaQue.toLocaleString("vi-VN");
  if (phan === 4) {
    if (vip && ch.vipGomP4) return "vip";
    if (doi(await env.DB.prepare(
      "UPDATE nguoi_dung SET free_p4_dung = 1 WHERE id = ? AND free_p4_dung = 0").bind(nd.id).run())) return "mien-phi";
    if (await truQue()) return "que";
    throw new LoiApi(402, `Bạn đã dùng hết lượt hỏi miễn phí. Vượt giới hạn: mỗi lượt tiếp theo ${gia}đ / quẻ.`,
      { can: "que", phan, vuotGioiHan: true });
  }
  if (!vip) {
    throw new LoiApi(402, phan === 5
      ? "Phần 5 dành cho thành viên VIP. Mua gói VIP để mở khóa."
      : "Phần này dành cho thành viên VIP, mỗi lượt hỏi thanh toán theo quẻ. Mua gói VIP để mở khóa.",
    { can: "vip", phan });
  }
  if (phan === 5) return "vip";
  if (await truQue()) return "que";
  throw new LoiApi(402, `Mỗi lượt hỏi phần này thanh toán ${gia}đ / quẻ.`, { can: "que", phan });
}

async function luanGiai(req, env, ch) {
  const nd = await nguoiDangNhap(req, env);
  const b = await docJson(req);
  const cd = CHUYEN_DE[b.chuyenDe];
  if (!cd) throw new LoiApi(400, "Chuyên đề không tồn tại.");
  let bai;
  try {
    bai = luan(b.chuyenDe, b.duLieu, new Date());
  } catch (e) {
    if (e instanceof LoiDuLieu) throw new LoiApi(400, e.message);
    throw e;
  }
  // Kiểm tra dữ liệu xong mới trừ lượt: nhập sai không mất lượt.
  const cach = await truLuot(env, ch, nd, cd.phan);
  await env.DB.prepare("INSERT INTO lich_su (nguoi_id, chuyen_de, cach_tinh, luc) VALUES (?, ?, ?, ?)")
    .bind(nd.id, b.chuyenDe, cach, Date.now()).run();
  const moi = await env.DB.prepare("SELECT * FROM nguoi_dung WHERE id = ?").bind(nd.id).first();
  return json({ bai, cachTinh: cach, toi: trangThai(moi, ch) });
}

// ---------------------------------------------------------------- đơn thanh toán SePay

function moTaDon(d, ch) {
  return {
    ma: d.ma,
    loai: d.loai,
    soTien: Number(d.so_tien),
    trangThai: d.trang_thai,
    hetHan: Number(d.tao_luc) + DON_MS,
    nganHang: ch.nganHang,
    soTk: ch.soTk,
    tenTk: ch.tenTk,
    noiDung: d.ma,
    qr: linkQr(ch, d.so_tien, d.ma),
  };
}

async function taoDon(req, env, ch) {
  const nd = await nguoiDangNhap(req, env);
  if (!ch.nganHang || !ch.soTk) throw new LoiApi(503, "Chưa cấu hình tài khoản nhận tiền (SEPAY_BANK, SEPAY_ACC).");
  const b = await docJson(req);
  const loai = b.loai === "vip" ? "vip" : b.loai === "que" ? "que" : null;
  if (!loai) throw new LoiApi(400, "Loại đơn không hợp lệ.");
  const soTien = loai === "vip" ? ch.giaVip : ch.giaQue;
  const bay = Date.now();
  // Dùng lại đơn đang chờ còn hạn để không sinh nhiều mã cho cùng một lần trả.
  const cu = await env.DB.prepare(
    "SELECT * FROM don WHERE nguoi_id = ? AND loai = ? AND trang_thai = 'cho' AND so_tien = ? AND tao_luc > ? ORDER BY tao_luc DESC LIMIT 1",
  ).bind(nd.id, loai, soTien, bay - DON_MS + 60000).first();
  if (cu) return json(moTaDon(cu, ch));
  for (let thu = 0; thu < 5; thu++) {
    const ma = maDon();
    try {
      await env.DB.prepare("INSERT INTO don (ma, nguoi_id, loai, so_tien, tao_luc) VALUES (?, ?, ?, ?, ?)")
        .bind(ma, nd.id, loai, soTien, bay).run();
      return json(moTaDon({ ma, loai, so_tien: soTien, trang_thai: "cho", tao_luc: bay }, ch));
    } catch { /* trùng mã: sinh mã khác */ }
  }
  throw new LoiApi(500, "Không tạo được đơn, vui lòng thử lại.");
}

async function xemDon(req, env, ch, ma) {
  const nd = await nguoiDangNhap(req, env);
  const d = await env.DB.prepare("SELECT * FROM don WHERE ma = ? AND nguoi_id = ?").bind(ma, nd.id).first();
  if (!d) throw new LoiApi(404, "Không tìm thấy đơn.");
  const ra = moTaDon(d, ch);
  if (d.trang_thai === "da-tt") {
    const moi = await env.DB.prepare("SELECT * FROM nguoi_dung WHERE id = ?").bind(nd.id).first();
    ra.toi = trangThai(moi, ch);
  }
  return json(ra);
}

/** Webhook SePay. Trả 200 {success:true} cho mọi giao dịch đã xử lý (kể cả không khớp) để SePay không gửi lại. */
async function webhookSepay(req, env, ch) {
  const khoa = env.SEPAY_API_KEY;
  if (!khoa) return json({ success: false, loi: "Chưa cấu hình SEPAY_API_KEY." }, 503);
  if (!bangNhau(req.headers.get("authorization") || "", `Apikey ${khoa}`)) return json({ success: false }, 401);
  const b = await docJson(req);
  const id = Number(b.id);
  if (!Number.isSafeInteger(id) || id <= 0) throw new LoiApi(400, "Thiếu id giao dịch.");
  if (b.transferType !== "in") return json({ success: true, boQua: "khong-phai-tien-vao" });
  const soTien = Math.round(Number(b.transferAmount) || 0);
  const noiDung = String(b.content || "").slice(0, 500);
  const timMa = (s) => (MA_DON.exec(String(s || "").toUpperCase().replace(/[^A-Z0-9]/g, " ").replace(/BCLS\s+/g, "BCLS")) || [])[0];
  const ma = timMa(b.code) || timMa(noiDung) || null;
  const bay = Date.now();

  const moi = await env.DB.prepare(
    "INSERT OR IGNORE INTO giao_dich (sepay_id, ma_don, so_tien, noi_dung, ket_qua, nhan_luc) VALUES (?, ?, ?, ?, 'dang-xu-ly', ?)",
  ).bind(id, ma, soTien, noiDung, bay).run();
  if (!doi(moi)) return json({ success: true, trung: true });

  const ghi = (kq) => env.DB.prepare("UPDATE giao_dich SET ket_qua = ? WHERE sepay_id = ?").bind(kq, id).run();
  const d = ma && await env.DB.prepare("SELECT * FROM don WHERE ma = ?").bind(ma).first();
  if (!d) { await ghi("khong-khop"); return json({ success: true, ketQua: "khong-khop" }); }
  if (d.trang_thai !== "cho") { await ghi("don-da-tt"); return json({ success: true, ketQua: "don-da-tt" }); }
  if (soTien < Number(d.so_tien)) { await ghi("thieu-tien"); return json({ success: true, ketQua: "thieu-tien" }); }

  // Cộng quyền và đóng đơn trong một lô (giao dịch): chỉ cộng khi đơn còn ở trạng thái chờ.
  const dieuKien = "id = (SELECT nguoi_id FROM don WHERE ma = ? AND trang_thai = 'cho')";
  const cong = d.loai === "vip"
    ? env.DB.prepare(`UPDATE nguoi_dung SET vip_den = MAX(vip_den, ?) + ? WHERE ${dieuKien}`).bind(bay, ch.vipNgay * NGAY_MS, ma)
    : env.DB.prepare(`UPDATE nguoi_dung SET luot_que = luot_que + 1 WHERE ${dieuKien}`).bind(ma);
  await env.DB.batch([
    cong,
    env.DB.prepare("UPDATE don SET trang_thai = 'da-tt', tt_luc = ?, sepay_id = ? WHERE ma = ? AND trang_thai = 'cho'").bind(bay, id, ma),
    env.DB.prepare("UPDATE giao_dich SET ket_qua = 'da-cong' WHERE sepay_id = ?").bind(id),
  ]);
  return json({ success: true, ketQua: "da-cong" });
}

// ---------------------------------------------------------------- định tuyến

async function api(req, env, duong) {
  const ch = cauHinh(env);
  const p = req.method;
  if (duong === "/api/cau-hinh" && p === "GET") {
    const ds = Object.entries(CHUYEN_DE).map(([ma, c]) => ({ ma, ...c }));
    return json({ giaQue: ch.giaQue, giaVip: ch.giaVip, vipNgay: ch.vipNgay, vipGomP4: ch.vipGomP4, chuyenDe: ds });
  }
  if (duong === "/api/dang-ky" && p === "POST") return dangKy(req, env, ch);
  if (duong === "/api/dang-nhap" && p === "POST") return dangNhap(req, env, ch);
  if (duong === "/api/dang-xuat" && p === "POST") return dangXuat(req, env);
  if (duong === "/api/toi" && p === "GET") return json({ toi: trangThai(await nguoiDangNhap(req, env), ch) });
  if (duong === "/api/luan" && p === "POST") return luanGiai(req, env, ch);
  if (duong === "/api/don" && p === "POST") return taoDon(req, env, ch);
  const m = /^\/api\/don\/(BCLS[A-Z0-9]{6})$/.exec(duong);
  if (m && p === "GET") return xemDon(req, env, ch, m[1]);
  if (duong === "/api/sepay" && p === "POST") return webhookSepay(req, env, ch);
  throw new LoiApi(404, "Không có API này.");
}

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    let duong = url.pathname;
    for (const tt of [TIEN_TO, ...TIEN_TO_CU]) {
      if (duong === tt) return Response.redirect(url.origin + TIEN_TO + "/" + url.search, 301);
      if (duong.startsWith(tt + "/")) { duong = duong.slice(tt.length); break; }
    }
    if (duong.startsWith("/api/")) {
      try {
        return await api(req, env, duong);
      } catch (e) {
        if (e instanceof LoiApi) return json({ loi: e.message, ...(e.them || {}) }, e.trangThai);
        console.error(e);
        return json({ loi: "Máy chủ gặp lỗi, vui lòng thử lại." }, 500);
      }
    }
    if (!env.ASSETS) return new Response("Không tìm thấy.", { status: 404 });
    const tep = new URL(url);
    tep.pathname = duong;
    return env.ASSETS.fetch(new Request(tep, req));
  },
};
