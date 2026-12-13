# Đưa web app lên Cloudflare Pages

Người dùng mở đường link (ví dụ `https://kymon.vocai.dev`) rồi lưu ra màn hình chính điện thoại. Không cần App Store hay Google Play.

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
