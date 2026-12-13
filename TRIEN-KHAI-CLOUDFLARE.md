# Đưa web app lên Cloudflare Pages

Người dùng mở đường link (ví dụ `https://kymon.vocai.dev`) rồi lưu ra màn hình chính điện thoại. Không cần App Store hay Google Play.

## Cách tự động (khuyên dùng)

App chạy ở **https://vocai.dev/kymon/**. Workflow `.github/workflows/cloudflare.yml` tự kiểm thử, dựng trang, đưa lên Cloudflare Pages (dự án `kymon`, địa chỉ gốc `kymon-3g8.pages.dev`), rồi triển khai Worker `cong-vocai/` gắn đường dẫn `vocai.dev/kymon` vào app, mỗi khi nhánh `main` thay đổi. Chỉ cần làm một lần:

1. **Token:** Cloudflare → ảnh đại diện → **My Profile** → **API Tokens** → tạo (hoặc sửa token đang dùng) với 4 quyền:
   - `Account` · `Cloudflare Pages` · `Edit`
   - `Account` · `Workers Scripts` · `Edit`
   - `Zone` · `DNS` · `Edit` (Zone Resources: `vocai.dev`)
   - `Zone` · `Workers Routes` · `Edit` (Zone Resources: `vocai.dev`)
2. **Account ID:** Cloudflare → **Workers & Pages** → cột bên phải có **Account ID**.
3. **GitHub:** repo → **Settings** → **Secrets and variables** → **Actions**, đặt 2 secret `CLOUDFLARE_API_TOKEN` và `CLOUDFLARE_ACCOUNT_ID` (sửa token thì cập nhật lại secret).
4. **Chạy:** tab **Actions** → **Triển khai Cloudflare Pages** → **Run workflow**.

Lưu ý:
- vocai.dev phải có bản ghi DNS bật proxy (đám mây cam). Chưa có bản ghi nào thì workflow tự tạo bản ghi giữ chỗ; đã có mà chưa bật proxy thì workflow cảnh báo để anh bật.
- Worker chỉ nhận `vocai.dev/kymon*`, mọi trang khác của vocai.dev giữ nguyên.
- Muốn thêm tên miền con riêng (ví dụ `kymon.vocai.dev`): đặt biến `CF_DOMAIN` ở tab **Variables**.
- Dùng cách này thì **không** làm các mục 1 và 2 bên dưới (cách làm tay).

## 1. Tạo dự án Pages (làm một lần)

1. Vào Cloudflare → **Workers & Pages** → **Create** → tab **Pages** → **Connect to Git**.
2. Cho Cloudflare quyền đọc kho `Hung-Phongdautu/Kymontran` (kho riêng tư vẫn được), chọn kho đó.
3. Cấu hình dựng:

   | Mục | Giá trị |
   | --- | --- |
   | Production branch | `main` |
   | Framework preset | None |
   | Build command | `python3 build.py --site dist` |
   | Build output directory | `dist` |

4. Bấm **Save and Deploy**. Sau khoảng một phút, trang chạy ở địa chỉ `https://<tên-dự-án>.pages.dev`.

Mỗi lần nhánh `main` thay đổi, Cloudflare tự dựng lại. Các nhánh khác có bản xem trước riêng.

## 2. Gắn tên miền vocai.dev

Tên miền `vocai.dev` phải đang dùng DNS của Cloudflare (cùng tài khoản).

1. Trong dự án Pages → **Custom domains** → **Set up a custom domain**.
2. Nhập `kymon.vocai.dev` (hoặc tên khác anh chọn) → **Activate domain**. Cloudflare tự tạo bản ghi DNS và chứng chỉ https.

## 3. Cài lên điện thoại

- **iPhone / iPad:** mở link bằng **Safari** → nút **Chia sẻ** → **Thêm vào Màn hình chính**. Trang tự hiện lời nhắc này ở cuối màn hình.
- **Android:** mở bằng Chrome → bấm nút **Cài đặt** trên thanh gợi ý (hoặc menu ⋮ → **Cài đặt ứng dụng**).

Sau khi cài, app mở toàn màn hình, có biểu tượng riêng và vẫn mở được khi mất mạng (bản đã xem lần cuối).

## 4. Các tệp liên quan

| Tệp | Vai trò |
| --- | --- |
| `public/pwa/manifest.webmanifest` | tên app, màu, biểu tượng |
| `public/pwa/sw.js` | bộ nhớ đệm để mở khi mất mạng; `build.py` gắn phiên bản mới mỗi lần dựng |
| `public/pwa/*.png` | biểu tượng 192, 512, maskable và apple-touch-icon |
| `public/pwa/_headers` | quy tắc bộ nhớ đệm của Cloudflare Pages |
| `public/js/khoi-dong.js` | đăng ký `sw.js` và thanh gợi ý cài đặt |

Bản đưa lên mạng (`dist/index.html`) để ảnh thành tệp riêng nên chỉ khoảng 200 KB. Tệp `index.html` ở gốc kho vẫn nhúng ảnh để mở thẳng trên máy.

## 5. Bật luận giải AI (tùy chọn, sau)

Dùng Cloudflare Workers theo [worker/README.md](worker/README.md), rồi điền địa chỉ worker vào `AI_ENDPOINT` trong `public/js/app.js`.
