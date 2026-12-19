// © 2026 Vocai — Giải mã vận mệnh. Bảo lưu mọi quyền — xem tệp LICENSE ở gốc kho.
// Máy chủ chạy thử trên máy: chạy đúng Worker thật (bat-cuc/worker/index.js) với
// cơ sở dữ liệu SQLite trong bộ nhớ thay cho D1, và phục vụ trang từ bat-cuc/app.
// Không cần tài khoản Cloudflare hay SePay.
//
//   npm run giai-ma:dev          → http://localhost:8790/giai-ma/
//   PORT=3000 npm run giai-ma:dev
//
// Giả lập SePay báo có tiền (thay BCLSXXXXXX bằng mã đơn hiện dưới QR, amount bằng số tiền):
//   curl -X POST http://localhost:8790/giai-ma/api/sepay -H "Authorization: Apikey dev-key" \
//     -H "content-type: application/json" \
//     -d '{"id":1,"transferType":"in","transferAmount":50000,"content":"BCLSXXXXXX"}'
//
// Cần Node 22.5 trở lên (dùng node:sqlite). Dữ liệu mất khi tắt máy chủ.
import http from "node:http";
import { readFileSync, existsSync, statSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join, normalize } from "node:path";
import { DatabaseSync } from "node:sqlite";
import worker from "../worker/index.js";

const GOC = join(dirname(fileURLToPath(import.meta.url)), "..");
const APP = join(GOC, "app");
const PORT = Number(process.env.PORT) || 8790;

const db = new DatabaseSync(":memory:");
db.exec(readFileSync(join(GOC, "worker/schema.sql"), "utf8"));

/** Lớp mỏng mô phỏng API D1 (prepare/bind/first/run/batch) trên node:sqlite. */
class Lenh {
  constructor(sql) { this.sql = sql; this.thamSo = []; }
  bind(...t) { this.thamSo = t; return this; }
  async first() { return db.prepare(this.sql).get(...this.thamSo) ?? null; }
  async all() { return { results: db.prepare(this.sql).all(...this.thamSo) }; }
  chay() { return { meta: { changes: Number(db.prepare(this.sql).run(...this.thamSo).changes) } }; }
  async run() { return this.chay(); }
}
const DB = {
  prepare: (sql) => new Lenh(sql),
  async batch(ds) {
    db.exec("BEGIN");
    try { const r = ds.map((l) => l.chay()); db.exec("COMMIT"); return r; } catch (e) { db.exec("ROLLBACK"); throw e; }
  },
};

const KIEU = {
  html: "text/html; charset=utf-8", js: "text/javascript; charset=utf-8", css: "text/css; charset=utf-8",
  png: "image/png", svg: "image/svg+xml", webmanifest: "application/manifest+json", json: "application/json",
};
const ASSETS = {
  fetch(req) {
    let p = decodeURIComponent(new URL(req.url).pathname);
    if (p.endsWith("/")) p += "index.html";
    const f = normalize(join(APP, p));
    if (!f.startsWith(APP) || !existsSync(f) || !statSync(f).isFile()) return new Response("Không tìm thấy", { status: 404 });
    return new Response(readFileSync(f), { headers: { "content-type": KIEU[f.split(".").pop()] || "application/octet-stream", "cache-control": "no-store" } });
  },
};

const env = {
  DB, ASSETS,
  SEPAY_API_KEY: process.env.SEPAY_API_KEY || "dev-key",
  SEPAY_BANK: process.env.SEPAY_BANK || "MBBank",
  SEPAY_ACC: process.env.SEPAY_ACC || "0123456789",
  SEPAY_ACC_NAME: process.env.SEPAY_ACC_NAME || "VOCAI (THU NGHIEM)",
};

http.createServer(async (req, res) => {
  try {
    if (req.url === "/" || req.url === "") { res.writeHead(302, { location: "/giai-ma/" }); return res.end(); }
    const phan = [];
    for await (const c of req) phan.push(c);
    const coThan = !["GET", "HEAD"].includes(req.method);
    const r = await worker.fetch(new Request(`http://localhost:${PORT}${req.url}`, {
      method: req.method, headers: req.headers, body: coThan && phan.length ? Buffer.concat(phan) : undefined,
    }), env);
    res.writeHead(r.status, Object.fromEntries(r.headers));
    res.end(Buffer.from(await r.arrayBuffer()));
  } catch (e) {
    console.error(e);
    res.writeHead(500); res.end("Lỗi máy chủ thử nghiệm");
  }
}).listen(PORT, () => console.log(`Giải mã vận mệnh (thử nghiệm): http://localhost:${PORT}/giai-ma/`));
