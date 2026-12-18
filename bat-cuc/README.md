# Giải mã vận mệnh — sản phẩm trọng tâm của Vocai

App web cho điện thoại, giải mã vận mệnh theo phương pháp *Bát Cực Linh Số – Số Tự Năng Lượng Học*.
Người dùng nhập thông tin (họ tên, ngày giờ sinh, số điện thoại, căn cước, biển số, mục tiêu xem sâu)
và nhận **Hồ sơ giải mã cá nhân** mang thương hiệu "GIẢI MÃ VẬN MỆNH · Vocai". Bài giải mã xuất PDF, in hoặc sao chép được.

Địa chỉ sau khi triển khai: **https://vocai.dev/giai-ma/** (đường cũ `vocai.dev/batcuc` tự chuyển về đây).

## Chuyên đề và quyền dùng

| Phần | Chuyên đề | Chương | Quyền dùng |
|---|---|---|---|
| 4 | Giải mã vận mệnh tổng hợp (SĐT · Căn cước · Biển số): tứ trụ, chuỗi từ trường, tổ hợp, đuôi số, 0/5, vận căn cước theo tuổi, biển số, chỉ số | 29–38 | 1 lượt **miễn phí** mỗi tài khoản; từ lượt 2 hiện **Vượt giới hạn** + QR SePay, **50.000 / quẻ** |
| 5 | Phân tích sâu từng từ trường | 39–48 | Gói **VIP** |
| 5 | Cặp số đặc biệt và số lặp | 49, 56–64 | VIP |
| 5 | Điều chỉnh từ trường cải vận & số may mắn (Lạc Thư) | 50–53 | VIP |
| 5 | Từ trường hôn nhân (nam – nữ) | 54–55, 75 | VIP |
| 5 | Tượng ý chữ số, Ngũ hành, Âm Dương | 65–78 | VIP |
| 6 | Số 0 và 5 trong từng từ trường | 80–89 | VIP **và** 50.000 / quẻ mỗi lượt |
| 6 | Mật mã từ trường theo chủ đề & chế ước | 90–91 | VIP và 50.000 / quẻ |
| 6 | Tam số thành tượng & quy trình án lệ | 92–95 | VIP và 50.000 / quẻ |
| Phụ lục | Tam nguyên mệnh, Cửu tinh, hôn phối | Phụ lục | VIP và 50.000 / quẻ |

Gói VIP đang có thì Phần 4 không giới hạn (tắt bằng biến `VIP_GOM_P4 = "0"`).
Các công thức "số tự trị liệu" (Ch.35) liên quan sức khỏe không đưa vào app.

## Cách hoạt động

- `lib/luan-so.js`, `lib/du-lieu.js`: bộ máy luận số. Chạy **trên máy chủ**, nên nội dung các phần trả phí không nằm trong mã của trang.
- `worker/index.js`: Cloudflare Worker phục vụ trang `app/` và API dưới `/giai-ma/api/…`; tài khoản, phiên đăng nhập, hạn mức lượt hỏi, đơn thanh toán, webhook SePay.
- `worker/schema.sql`: bảng D1 (người dùng, phiên, đơn, giao dịch, lịch sử).
- `app/`: giao diện điện thoại (HTML/CSS/JS thuần, không thư viện ngoài).

Luồng thanh toán: trang gọi `POST /api/luan` → máy chủ trả `402` khi hết lượt → trang tạo đơn (`POST /api/don`), hiện
mã QR `qr.sepay.vn` có số tiền và nội dung `BCLSxxxxxx`, ghi **50.000 / quẻ** dưới mã → khi khách chuyển khoản, SePay gọi
webhook `POST /giai-ma/api/sepay` → máy chủ khớp mã đơn, đủ tiền thì cộng 1 quẻ (hoặc kích hoạt VIP) → trang hỏi lại
mỗi 3 giây, thấy đơn đã thanh toán thì hiện **Thanh toán thành công** rồi tự giải mã tiếp.
Webhook chống ghi nhận trùng theo id giao dịch SePay; chuyển thiếu tiền không được cộng.

## Cài đặt lần đầu

1. **SePay** (my.sepay.vn): liên kết tài khoản ngân hàng nhận tiền. Vào *Cấu hình công ty → Cấu hình chung*, khai
   tiền tố mã thanh toán `BCLS` (để SePay tách mã vào trường `code`). Vào *WebHooks → Thêm webhook*:
   - URL: `https://vocai.dev/giai-ma/api/sepay`
   - Sự kiện: *Có tiền vào*
   - Kiểu chứng thực: **API Key**, đặt một chuỗi bí mật dài (ví dụ 40 ký tự ngẫu nhiên).
2. **GitHub** → Settings → Secrets and variables → Actions:
   - Secret `BATCUC_SEPAY_API_KEY`: đúng chuỗi API Key ở bước 1.
   - Variables `BATCUC_SEPAY_BANK` (mã ngân hàng theo danh sách của SePay, ví dụ `MBBank`, `Vietcombank`, `ACB`),
     `BATCUC_SEPAY_ACC` (số tài khoản), `BATCUC_SEPAY_TEN` (tên chủ tài khoản), tùy chọn `BATCUC_GIA_VIP`.
   - Token `CLOUDFLARE_API_TOKEN` hiện có cần thêm quyền **Account · D1 · Edit**.
3. Đẩy lên `main` (hoặc chạy tay workflow *Triển khai Giải mã vận mệnh*). Workflow tự tạo D1 `bat-cuc`, tạo bảng, triển khai
   Worker tại `vocai.dev/giai-ma*` và đặt khóa webhook.
4. Thử: đăng ký tài khoản, giải mã Phần 4 (miễn phí), giải mã lần 2 để thấy bảng QR; chuyển 50.000đ đúng nội dung và chờ
   màn hình "Thanh toán thành công". SePay có nút *Gửi thử webhook* để kiểm tra kết nối.

Giá: `GIA_QUE` (mặc định 50000), `GIA_VIP` (299000), `VIP_NGAY` (30) trong `wrangler.toml` hoặc biến GitHub.

## Chạy và kiểm thử trên máy

```bash
node --test test/bat-cuc.test.mjs      # bộ máy luận số + API (D1 giả lập bằng node:sqlite)
cd bat-cuc && npx wrangler@4 dev       # chạy thử cục bộ: http://localhost:8787/giai-ma/
npx wrangler@4 d1 execute bat-cuc --local --file worker/schema.sql   # tạo bảng cho bản cục bộ
```

Chạy cục bộ cần biến `SEPAY_BANK`, `SEPAY_ACC`, `SEPAY_API_KEY` trong `bat-cuc/.dev.vars` (tệp này không đưa lên kho).
