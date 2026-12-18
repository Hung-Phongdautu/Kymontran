// Kiểm thử Bát Cực Linh Số: bộ máy luận số, tài khoản, hạn mức lượt hỏi, đơn SePay và webhook.
// D1 được giả lập bằng node:sqlite (D1 cũng là SQLite).
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import { luan, CHUYEN_DE, docChuoi, menhQuai, doiBienSo, vanCccd } from "../bat-cuc/lib/luan-so.js";
import worker, { chuanTaiKhoan, linkQr } from "../bat-cuc/worker/index.js";

const HOM_NAY = new Date(Date.UTC(2026, 11, 18));
const MAU = {
  hoTen: "A HH", ngaySinh: "1983-04-15", gioiTinh: "nam", ngheNghiep: "Công nhân công ty", honNhan: "ket-hon",
  sdt: "0913.764.994", cccd: "074083000185", bienSo: "51K-686.86", mucTieu: ["tai-van", "tong-quan"],
  doiPhuong: { ngaySinh: "1985-06-01", gioiTinh: "nu" },
};

// ---------------------------------------------------------------- bộ máy luận số

test("đọc chuỗi từ trường số điện thoại (bỏ số 0 đầu)", () => {
  const ds = docChuoi("913764994").doan.map((x) => x.so);
  assert.deepEqual(ds, ["91", "13", "37", "76", "64", "49", "99", "94"]);
});

test("0 và 5 trong suốt khi ghép cặp", () => {
  const c = docChuoi("1503").doan;
  assert.equal(c.length, 1);
  assert.equal(c[0].so, "1503");
  assert.equal(c[0].cap, "13");
  assert.ok(c[0].an && c[0].hien);
});

test("mệnh quái khớp ví dụ trong sách (nam 1948, nữ 1947 đều là 7)", () => {
  assert.equal(menhQuai({ y: 1948, m: 6, d: 1 }, "nam").so, 7);
  assert.equal(menhQuai({ y: 1947, m: 6, d: 1 }, "nu").so, 7);
  // Trước Lập xuân tính theo năm trước.
  assert.equal(menhQuai({ y: 1949, m: 1, d: 20 }, "nam").nam, 1948);
});

test("biển số: bỏ mã tỉnh, chữ cái đổi thành số thứ tự", () => {
  assert.equal(doiBienSo("51K68686").so, "1168686");
});

test("căn cước: đọc từ số thứ 4, đánh dấu vận hiện tại", () => {
  const v = vanCccd("083000185", 43);
  assert.equal(v.length, 9);
  assert.deepEqual(v.filter((c) => c.hienTai).map((c) => c.cap), ["85"]);
  assert.equal(v[2].sao, "thien-y"); // 30 mượn số thật phía sau: 31
  assert.ok(JSON.stringify(luan("p4-luan-so", MAU, HOM_NAY)).includes("083000185"));
});

test("mọi chuyên đề chạy được với dữ liệu mẫu", () => {
  for (const ma of Object.keys(CHUYEN_DE)) {
    const r = luan(ma, MAU, HOM_NAY);
    assert.equal(r.chuyenDe, ma);
    assert.ok(r.khoi.length >= 3, ma);
    assert.ok(JSON.stringify(r).length > 500, ma);
  }
});

test("Phần 4 khớp ảnh mẫu: Tứ trụ Quý Hợi, Bính Thìn, Quý Dậu", () => {
  const s = JSON.stringify(luan("p4-luan-so", MAU, HOM_NAY));
  for (const t of ["Quý Hợi", "Bính Thìn", "Quý Dậu", "Diên Niên", "0913.764.994", "GIẢI MÃ VẬN MỆNH"]) assert.ok(s.includes(t), t);
});

test("thiếu dữ liệu bắt buộc thì báo lỗi rõ ràng", () => {
  assert.throws(() => luan("p4-luan-so", { hoTen: "X" }, HOM_NAY), /điện thoại/i);
  assert.throws(() => luan("pl-menh-quai", { sdt: "0913764994" }, HOM_NAY));
});

// ---------------------------------------------------------------- giả lập D1

function taoD1() {
  const db = new DatabaseSync(":memory:");
  db.exec(readFileSync(new URL("../bat-cuc/worker/schema.sql", import.meta.url), "utf8"));
  class Lenh {
    constructor(sql) { this.sql = sql; this.ts = []; }
    bind(...ts) { this.ts = ts; return this; }
    async first() { return db.prepare(this.sql).get(...this.ts) ?? null; }
    async all() { return { results: db.prepare(this.sql).all(...this.ts) }; }
    async run() { return { meta: { changes: Number(db.prepare(this.sql).run(...this.ts).changes) } }; }
    chay() { return { meta: { changes: Number(db.prepare(this.sql).run(...this.ts).changes) } }; }
  }
  return {
    raw: db,
    prepare: (sql) => new Lenh(sql),
    async batch(ds) {
      db.exec("BEGIN");
      try { const kq = ds.map((d) => d.chay()); db.exec("COMMIT"); return kq; } catch (e) { db.exec("ROLLBACK"); throw e; }
    },
  };
}

const KHOA = "khoa-thu-nghiem-123";
function taoEnv(them = {}) {
  return { DB: taoD1(), SEPAY_API_KEY: KHOA, SEPAY_BANK: "MBBank", SEPAY_ACC: "0123456789", SEPAY_ACC_NAME: "VOCAI", ...them };
}

async function goi(env, duong, { method = "GET", body, token, headers = {} } = {}) {
  const h = { ...headers };
  if (body !== undefined) h["content-type"] = "application/json";
  if (token) h.authorization = `Bearer ${token}`;
  const res = await worker.fetch(new Request(`https://vocai.dev/batcuc${duong}`, {
    method, headers: h, body: body === undefined ? undefined : JSON.stringify(body),
  }), env);
  return { status: res.status, data: await res.json() };
}

async function dangKy(env, taiKhoan = "0913764994") {
  const r = await goi(env, "/api/dang-ky", { method: "POST", body: { taiKhoan, matKhau: "matkhau123", ten: "A HH" } });
  assert.equal(r.status, 200, JSON.stringify(r.data));
  return r.data.token;
}

let soGd = 1000;
function webhook(env, { ma, soTien, khoa = KHOA, id = ++soGd, noiDung }) {
  return goi(env, "/api/sepay", {
    method: "POST",
    headers: { authorization: `Apikey ${khoa}` },
    body: {
      id, gateway: "MBBank", transactionDate: "2026-12-18 10:00:00", accountNumber: "0123456789", code: null,
      content: noiDung ?? `CT DEN:123 ${ma} chuyen tien`, transferType: "in", transferAmount: soTien, referenceCode: "FT1",
    },
  });
}

// ---------------------------------------------------------------- API

test("chuẩn hóa tài khoản: số điện thoại và email", () => {
  assert.equal(chuanTaiKhoan("+84 913 764 994"), "0913764994");
  assert.equal(chuanTaiKhoan("0913.764.994"), "0913764994");
  assert.equal(chuanTaiKhoan("A@B.VN"), "a@b.vn");
  assert.throws(() => chuanTaiKhoan("12345"));
});

test("link QR SePay đúng định dạng", () => {
  const u = new URL(linkQr({ soTk: "0123", nganHang: "MBBank" }, 50000, "BCLSABC123"));
  assert.equal(u.host, "qr.sepay.vn");
  assert.equal(u.searchParams.get("amount"), "50000");
  assert.equal(u.searchParams.get("des"), "BCLSABC123");
});

test("đăng ký, đăng nhập, mật khẩu được băm", async () => {
  const env = taoEnv();
  await dangKy(env);
  const hang = env.DB.raw.prepare("SELECT mat_khau FROM nguoi_dung").get();
  assert.ok(hang.mat_khau.startsWith("pbkdf2$") && !hang.mat_khau.includes("matkhau123"));
  assert.equal((await goi(env, "/api/dang-ky", { method: "POST", body: { taiKhoan: "0913764994", matKhau: "khac1234" } })).status, 409);
  assert.equal((await goi(env, "/api/dang-nhap", { method: "POST", body: { taiKhoan: "0913764994", matKhau: "sai" } })).status, 401);
  const ok = await goi(env, "/api/dang-nhap", { method: "POST", body: { taiKhoan: "+84913764994", matKhau: "matkhau123" } });
  assert.equal(ok.status, 200);
  assert.equal((await goi(env, "/api/toi", { token: ok.data.token })).data.toi.mienPhiP4, true);
  await goi(env, "/api/dang-xuat", { method: "POST", token: ok.data.token });
  assert.equal((await goi(env, "/api/toi", { token: ok.data.token })).status, 401);
});

test("Phần 4: lượt 1 miễn phí, lượt 2 vượt giới hạn, trả 50.000đ qua SePay rồi dùng tiếp", async () => {
  const env = taoEnv();
  const token = await dangKy(env);
  const hoi = () => goi(env, "/api/luan", { method: "POST", token, body: { chuyenDe: "p4-luan-so", duLieu: MAU } });

  assert.equal((await goi(env, "/api/luan", { method: "POST", body: { chuyenDe: "p4-luan-so", duLieu: MAU } })).status, 401);

  const l1 = await hoi();
  assert.equal(l1.status, 200);
  assert.equal(l1.data.cachTinh, "mien-phi");
  assert.ok(l1.data.bai.khoi.length > 3);

  // Nhập sai dữ liệu không mất lượt và không lộ bài.
  const sai = await goi(env, "/api/luan", { method: "POST", token, body: { chuyenDe: "p4-luan-so", duLieu: { hoTen: "x" } } });
  assert.equal(sai.status, 400);

  const l2 = await hoi();
  assert.equal(l2.status, 402);
  assert.equal(l2.data.can, "que");
  assert.equal(l2.data.vuotGioiHan, true);
  assert.match(l2.data.loi, /50\.000đ \/ quẻ/);
  assert.equal(l2.data.bai, undefined);

  const don = await goi(env, "/api/don", { method: "POST", token, body: { loai: "que" } });
  assert.equal(don.status, 200);
  assert.equal(don.data.soTien, 50000);
  assert.match(don.data.ma, /^BCLS[A-Z0-9]{6}$/);
  assert.ok(don.data.qr.startsWith("https://qr.sepay.vn/img?"));
  // Tạo lại khi đơn còn chờ thì dùng lại mã cũ.
  assert.equal((await goi(env, "/api/don", { method: "POST", token, body: { loai: "que" } })).data.ma, don.data.ma);

  assert.equal((await goi(env, `/api/don/${don.data.ma}`, { token })).data.trangThai, "cho");

  // Webhook sai khóa bị từ chối; thiếu tiền không cộng.
  assert.equal((await webhook(env, { ma: don.data.ma, soTien: 50000, khoa: "sai" })).status, 401);
  assert.equal((await webhook(env, { ma: don.data.ma, soTien: 20000 })).data.ketQua, "thieu-tien");
  assert.equal((await goi(env, `/api/don/${don.data.ma}`, { token })).data.trangThai, "cho");

  // Ngân hàng có thể chèn dấu hoặc viết thường nội dung: vẫn nhận ra mã.
  const id = ++soGd;
  const ok = await webhook(env, { id, ma: don.data.ma, soTien: 50000, noiDung: `NHAN TU 0913 ${don.data.ma.toLowerCase()} FT2635` });
  assert.equal(ok.data.ketQua, "da-cong");
  // SePay gửi lại cùng giao dịch: không cộng hai lần.
  assert.equal((await webhook(env, { id, ma: don.data.ma, soTien: 50000 })).data.trung, true);

  const xem = await goi(env, `/api/don/${don.data.ma}`, { token });
  assert.equal(xem.data.trangThai, "da-tt");
  assert.equal(xem.data.toi.luotQue, 1);

  const l3 = await hoi();
  assert.equal(l3.status, 200);
  assert.equal(l3.data.cachTinh, "que");
  assert.equal(l3.data.toi.luotQue, 0);
  assert.equal((await hoi()).status, 402);
});

test("Phần 5 cần VIP; Phần 6 cần VIP và trả theo quẻ; VIP gồm Phần 4", async () => {
  const env = taoEnv();
  const token = await dangKy(env, "kh@vidu.vn");
  const hoi = (chuyenDe) => goi(env, "/api/luan", { method: "POST", token, body: { chuyenDe, duLieu: MAU } });

  const p5 = await hoi("p5-tu-truong");
  assert.equal(p5.status, 402);
  assert.equal(p5.data.can, "vip");
  assert.equal((await hoi("p6-khong-nam")).data.can, "vip");
  assert.equal((await hoi("pl-menh-quai")).data.can, "vip");

  const vip = await goi(env, "/api/don", { method: "POST", token, body: { loai: "vip" } });
  assert.equal(vip.data.soTien, 299000);
  assert.equal((await webhook(env, { ma: vip.data.ma, soTien: 299000 })).data.ketQua, "da-cong");
  const toi = (await goi(env, "/api/toi", { token })).data.toi;
  assert.equal(toi.vip, true);
  assert.ok(toi.vipDen > Date.now() + 29 * 86400000);

  assert.equal((await hoi("p5-tu-truong")).data.cachTinh, "vip");
  assert.equal((await hoi("p5-tu-truong")).status, 200);

  // VIP: Phần 4 không giới hạn, lượt miễn phí vẫn còn nguyên.
  assert.equal((await hoi("p4-luan-so")).data.cachTinh, "vip");
  assert.equal((await hoi("p4-luan-so")).data.cachTinh, "vip");

  const p6 = await hoi("p6-chu-de");
  assert.equal(p6.status, 402);
  assert.equal(p6.data.can, "que");
  const que = await goi(env, "/api/don", { method: "POST", token, body: { loai: "que" } });
  await webhook(env, { ma: que.data.ma, soTien: 50000 });
  assert.equal((await hoi("p6-chu-de")).data.cachTinh, "que");
  assert.equal((await hoi("p6-chu-de")).status, 402);
});

test("webhook: không khớp mã, tiền ra, chưa cấu hình khóa", async () => {
  const env = taoEnv();
  assert.equal((await webhook(env, { ma: "BCLSZZZZZZ", soTien: 50000 })).data.ketQua, "khong-khop");
  const ra = await goi(env, "/api/sepay", {
    method: "POST", headers: { authorization: `Apikey ${KHOA}` },
    body: { id: 99, transferType: "out", transferAmount: 50000, content: "x" },
  });
  assert.equal(ra.data.boQua, "khong-phai-tien-vao");
  const env2 = taoEnv({ SEPAY_API_KEY: "" });
  assert.equal((await webhook(env2, { ma: "BCLSZZZZZZ", soTien: 1 })).status, 503);
});

test("đơn của người khác không xem được; thiếu cấu hình ngân hàng thì báo 503", async () => {
  const env = taoEnv();
  const a = await dangKy(env, "0900000001");
  const b = await dangKy(env, "0900000002");
  const don = await goi(env, "/api/don", { method: "POST", token: a, body: { loai: "que" } });
  assert.equal((await goi(env, `/api/don/${don.data.ma}`, { token: b })).status, 404);
  const env2 = taoEnv({ SEPAY_ACC: "" });
  const t = await dangKy(env2);
  assert.equal((await goi(env2, "/api/don", { method: "POST", token: t, body: { loai: "que" } })).status, 503);
});

test("cấu hình công khai và định tuyến tiền tố /batcuc", async () => {
  const env = taoEnv({ GIA_VIP: "199000" });
  const ch = await goi(env, "/api/cau-hinh");
  assert.equal(ch.data.giaQue, 50000);
  assert.equal(ch.data.giaVip, 199000);
  assert.equal(ch.data.chuyenDe.filter((c) => c.phan === 4).length, 1);
  const r = await worker.fetch(new Request("https://vocai.dev/batcuc"), env);
  assert.equal(r.status, 301);
  assert.equal(r.headers.get("location"), "https://vocai.dev/giai-ma/");
  assert.equal((await worker.fetch(new Request("https://vocai.dev/giai-ma/api/cau-hinh"), env)).status, 200);
  assert.equal((await goi(env, "/api/khong-co")).status, 404);
  let hoi;
  const env3 = { ...env, ASSETS: { fetch: (req) => { hoi = new URL(req.url).pathname; return new Response("ok"); } } };
  await worker.fetch(new Request("https://vocai.dev/batcuc/app.js"), env3);
  assert.equal(hoi, "/app.js");
});
