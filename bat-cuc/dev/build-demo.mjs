// © 2026 Vocai — Giải mã vận mệnh. Bảo lưu mọi quyền — xem tệp LICENSE ở gốc kho.
// Dựng bản demo tĩnh (không cần máy chủ) vào bat-cuc/demo-dist/:
//   - chép giao diện từ bat-cuc/app
//   - đóng gói bộ máy giải mã (lib/luan-so.js) thành engine.js chạy trên trình duyệt
//   - tải gói daisyUI đúng như index.html dùng, lưu thành daisy.css (để chạy được cả nơi chặn CDN gộp)
//   - nạp bat-cuc/demo/demo-api.js: máy chủ giả lập trong trình duyệt + nút "Mô phỏng chuyển khoản"
//
//   npm run giai-ma:demo         → dựng xong, mở bat-cuc/demo-dist/index.html qua một máy chủ tĩnh bất kỳ
//   (ví dụ: npx serve bat-cuc/demo-dist)
import { execFileSync } from "node:child_process";
import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const GOC = join(dirname(fileURLToPath(import.meta.url)), "..");
const APP = join(GOC, "app");
const RA = join(GOC, "demo-dist");

rmSync(RA, { recursive: true, force: true });
mkdirSync(RA, { recursive: true });
for (const f of ["app.js", "app.css", "icon.svg", "icon-192.png", "icon-512.png"]) cpSync(join(APP, f), join(RA, f));
cpSync(join(GOC, "demo/demo-api.js"), join(RA, "demo-api.js"));

execFileSync("npx", ["-y", "esbuild@0.24", join(GOC, "lib/luan-so.js"), "--bundle", "--format=iife",
  "--global-name=GMVM_ENGINE", "--platform=browser", `--outfile=${join(RA, "engine.js")}`], { stdio: "inherit" });

let html = readFileSync(join(APP, "index.html"), "utf8");
const cdn = /<link rel="stylesheet" href="(https:\/\/cdn\.jsdelivr\.net\/combine\/[^"]+)">/.exec(html);
if (!cdn) throw new Error("Không thấy dòng nạp daisyUI trong index.html");
const r = await fetch(cdn[1]);
if (!r.ok) throw new Error(`Tải daisyUI lỗi ${r.status}`);
writeFileSync(join(RA, "daisy.css"), await r.text());

html = html
  .replace("<title>Giải mã vận mệnh · Vocai</title>", "<title>Giải mã vận mệnh · Demo giao diện</title>")
  .replace(cdn[0], '<link rel="stylesheet" href="daisy.css">')
  .replace('<link rel="manifest" href="manifest.webmanifest">\n', "")
  .replace('<script src="app.js"></script>', '<script src="engine.js"></script>\n<script src="demo-api.js"></script>\n<script src="app.js"></script>')
  .replace("</head>", `<style>
.dai-demo{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:6px max(14px,env(safe-area-inset-right)) 6px max(14px,env(safe-area-inset-left));padding-top:max(6px,env(safe-area-inset-top));font-size:13px;font-weight:600;background:#b4232a;color:#fff}
.dai-demo button{border:1px solid #fff8;border-radius:8px;background:transparent;color:#fff;padding:6px 10px;min-height:36px;font:inherit;cursor:pointer;flex:none}
.ghi-demo{margin:6px 0 0;font-size:13px;text-align:center;opacity:.75}
</style>
</head>`);
writeFileSync(join(RA, "index.html"), html);
console.log(`Đã dựng demo vào ${RA}`);
