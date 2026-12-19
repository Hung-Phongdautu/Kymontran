# Giải mã vận mệnh (Vocai): hướng dẫn cho người và AI agent

Tệp này dành cho VS Code (Copilot, Claude Code, Cline…), Google Antigravity và mọi agent đọc `AGENTS.md`.
Đọc hết trước khi sửa mã trong `bat-cuc/`.

## App là gì

App điện thoại "Giải mã vận mệnh" giải mã số điện thoại, căn cước và biển số theo phương pháp Bát Cực Linh Số.
Chạy tại `vocai.dev/giai-ma/` trên một Cloudflare Worker, cơ sở dữ liệu D1, thanh toán bằng mã QR SePay.

| Phần | Chuyên đề | Quyền dùng |
|---|---|---|
| Phần 4 · Giải mã vận mệnh | `p4-luan-so` | 1 lượt miễn phí mỗi tài khoản, từ lượt 2 trả **50.000đ / quẻ** |
| Phần 5 · Giải mã chuyên sâu | 5 chuyên đề | Cần gói VIP |
| Phần 6 · Giải mã bí truyền, Phụ lục | 4 chuyên đề | Cần VIP và trả thêm 1 quẻ mỗi lượt |

## Cấu trúc

```
bat-cuc/
  lib/luan-so.js      bộ máy giải mã (ESM), luan(maChuyenDe, duLieu, homNay) → bài giải mã dạng khối
  lib/du-lieu.js      bảng dữ liệu: 8 sao, cặp số, ý nghĩa…
  worker/index.js     API + hạn mức + đơn SePay + webhook (Cloudflare Worker)
  worker/schema.sql   bảng D1
  app/                giao diện: index.html, app.css, app.js, manifest, sw.js, biểu tượng
  demo/demo-api.js    máy chủ giả lập trong trình duyệt (chỉ cho bản demo)
  dev/server.mjs      chạy Worker thật trên máy với SQLite trong bộ nhớ
  dev/build-demo.mjs  dựng bản demo tĩnh vào demo-dist/ (không đưa vào git)
  wrangler.toml       cấu hình Worker, tuyến vocai.dev/giai-ma*
test/bat-cuc.test.mjs kiểm thử bộ máy và API (ở gốc kho)
```

## Lệnh

Chạy ở gốc kho. Cần Node 22.5 trở lên.

```bash
npm run giai-ma:dev    # http://localhost:8790/giai-ma/, Worker thật + SQLite trong bộ nhớ
npm run giai-ma:demo   # dựng bản demo tĩnh vào bat-cuc/demo-dist/
npm test               # toàn bộ kiểm thử của kho, phải đạt hết trước khi commit
```

Thử thanh toán khi chạy `giai-ma:dev`: lấy mã `BCLSxxxxxx` hiện dưới QR, rồi gọi lệnh `curl` mẫu ở đầu `dev/server.mjs`.

## Giao diện (lớp đang được tinh chỉnh)

- HTML/CSS/JS thuần, **không** có bước build, **không** React, **không** Tailwind runtime.
- **daisyUI 5.8.3**: chỉ nạp các thành phần cần dùng, gộp qua jsDelivr ở dòng `<link>` trong `app/index.html`. Dùng thêm thành phần nào (ví dụ `collapse`, `drawer`) thì thêm `npm/daisyui@5.8.3/components/<ten>.css` vào URL đó.
- Kiểu bảng của Tabler nằm ở `.bang-tabler` trong `app.css`. Biểu tượng là SVG Tabler nội tuyến (sprite `<symbol id="i-…">` đầu `index.html`), không nạp cả thư viện Tabler.
- Hai theme `vanmenh-toi` (tối, mặc định) và `vanmenh-sang`, khai báo bằng biến daisyUI ở đầu `app.css`. Lựa chọn lưu ở `localStorage["gmvm.theme"]`.
- 4 màn hình chuyển bằng hash: `#trang-chu`, `#giai-ma`, `#ho-so`, `#tai-khoan`. Thanh đáy là `nav.dock`.
- Có mục riêng cho Safari iOS 18 ở cuối `app.css`: ô nhập tối thiểu 16px, ô ngày, vùng an toàn. Đừng xóa.
- Tên biến và hàm viết bằng tiếng Việt không dấu (`veBai`, `luanGiai`, `taoDon`…). Giữ cách đặt tên này.

## Quy tắc bắt buộc

1. **Không đổi thuật toán** trong `lib/` và **không đổi luật hạn mức hay thanh toán** trong `worker/` khi chỉ sửa giao diện. Muốn đổi thì sửa luôn kiểm thử trong `test/bat-cuc.test.mjs` và nói rõ trong commit.
2. **Giữ nguyên các `id`** mà `app.js` dùng: form (`hoTen`, `ngaySinh`, `sdt`, `cccd`, `bienSo`…), hộp thoại (`hopDangNhap`, `hopVip`, `hopQr`, `qrCho`, `qrXong`, `nhanVuot`, `giaDuoiQr`, `khungDemo`…). Đổi id nào thì sửa `app.js` cho khớp.
3. Dòng dưới mã QR phải là **"50.000 / quẻ"**. Lượt hỏi thứ 2 của Phần 4 phải hiện nhãn **"Vượt giới hạn"**.
4. **Không bao giờ commit bí mật**: khóa SePay, token Cloudflare, tệp `.dev.vars`. Bí mật chỉ nằm trong GitHub Secrets hoặc `wrangler secret`.
5. Thương hiệu là **"Giải mã vận mệnh · Vocai"**. Không dùng lại "KDH" hay "Kham Dư".
6. **Gộp vào `main` là triển khai thật**: workflow `.github/workflows/bat-cuc.yml` tự đưa lên vocai.dev. Làm việc trên nhánh riêng và chỉ gộp khi đã duyệt bản demo.

## Kiểm tra trước khi commit

- `npm test` đạt hết.
- Mở `npm run giai-ma:dev` trên trình duyệt ở cỡ điện thoại (390×844), thử cả hai theme. Không có cuộn ngang.
- Đi hết luồng: đăng ký → giải mã miễn phí → lượt 2 hiện QR "Vượt giới hạn" → giả lập webhook → "Thanh toán thành công" → tự giải mã tiếp.
