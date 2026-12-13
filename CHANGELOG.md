## 2026-12-13

- Gỡ nội dung mô tả quy trình khỏi giao diện.

# Nhật ký thay đổi

## 2026-12-13 (tự động triển khai, vocai.dev/kymon)

- Workflow `.github/workflows/cloudflare.yml`: mỗi lần `main` thay đổi, tự kiểm thử, dựng, đưa lên Cloudflare Pages và triển khai Worker `cong-vocai/` để app chạy ở `vocai.dev/kymon/`.
- Workflow đọc địa chỉ pages.dev thật của dự án (`kymon-3g8.pages.dev`) thay vì tự ghép tên.
- Manifest dùng đường dẫn tương đối để cài được khi app nằm dưới `/kymon/`.
- Tên miền con riêng thành tùy chọn (biến `CF_DOMAIN`).

## 2026-12-13 (web app cài lên điện thoại)

- Trang thành web app: có manifest, biểu tượng, `sw.js` để mở khi mất mạng, và thanh gợi ý "Thêm vào Màn hình chính" (Safari trên iPhone) hoặc nút "Cài đặt" (Chrome trên Android).
- `build.py --site dist` ghi thêm các tệp web app và để ảnh thành tệp riêng, nên trang đưa lên mạng giảm từ khoảng 5,8 MB xuống khoảng 200 KB.
- Đưa lên Cloudflare Pages và gắn tên miền vocai.dev: xem [TRIEN-KHAI-CLOUDFLARE.md](TRIEN-KHAI-CLOUDFLARE.md).
- Chân trang có liên kết tới vocai.dev.
- Ghi chú: các mục cũ bên dưới nhắc `src/` và `tests/`; nay là `lib/` và `test/`.

## 2026-11-18 (tổ chức lại kho)

- Bố cục kho theo vai trò, tham khảo cách chia của qfdk/qimen (không lấy mã):
  - `lib/`: bộ máy tách thành 12 mô-đun bước (`b01` … `b12`), thư viện tra cứu `bang-tra.js`, lịch `lich.js`, điều phối `kymon.js`.
  - `views/`, `public/`: khung trang, CSS, JS, ảnh; `test/`: kiểm thử theo mô-đun bằng `node --test`.
  - `docs/quy-trinh-lap-tran.md`: tài liệu phương pháp gốc; `docs/giay-phep-thanh-phan.md`: kiểm tra giấy phép.
  - `data/*.csv`: 8 bảng tra xuất từ `lib/` (Cục số, Phù đầu, Tuần thủ, Địa bàn 18 cục, Ngũ Tý Độn, bản cung gốc, Bát Thần, giờ giao tiết 1900 – 2100).
  - `package.json` với các lệnh `npm start`, `npm test`, `npm run build`, `npm run bang-tra`, `npm run demo`.
- Trang Tra Cứu: thay bốn tra cứu nhanh bằng bàn làm việc 13 thẻ, mỗi thẻ là một mô-đun độc lập theo dữ liệu nhập; có nút điền dữ liệu từ bàn vừa lập.
- Quy trình GitHub Pages chỉ chạy khi bấm tay; hướng dẫn để kho riêng tư trong `KHOI-CHAY.md`.

## 2026-11-19

- Quy đổi giờ như các trang lập bàn Kỳ Môn thường dùng:
  - Giờ giao tiết lấy từ bảng Thọ Tinh vạn niên lịch 1900 – 2100 (`src/tiet-khi.js`, chính xác tới phút), thay cho công thức sai số khoảng 15 phút. Ngoài khoảng năm đó vẫn dùng công thức.
  - Chọn nơi lập trận (11 thành phố Việt Nam và Bắc Kinh); giờ nhập là giờ đồng hồ tại nơi đó, kể cả múi giờ lịch sử.
  - Tùy chọn đổi Can Chi giờ theo giờ Mặt Trời thật (kinh độ và phương trình thời gian).
  - Tùy chọn đổi ngày lúc 23h (giờ Tý sớm) hoặc 0h (giờ Tý muộn).
  - Mục "Quy đổi giờ của bàn này" dưới bàn: giờ đồng hồ, UTC, giờ Bắc Kinh, giờ Mặt Trời trung bình và thật, giờ giao tiết hiện tại và kế tiếp.
- Thêm bài Kiến Thức "Quy đổi giờ khi lập trận" và câu hỏi FAQ "Nên dùng giờ đồng hồ hay giờ Mặt Trời thật?".

## 2026-11-18

- Viết lại bộ máy lập trận theo tài liệu phương pháp gốc, tách riêng thành `src/kymon.js`:
  - Tứ trụ đủ năm, tháng, ngày, giờ; năm đổi ở Lập xuân, tháng đổi theo tiết, giờ Tý từ 23h tính sang ngày hôm sau.
  - Tiết khí tính theo vị trí Mặt Trời thay cho ngày cố định; Nguyên tính theo Phù đầu thay cho số ngày trong tiết.
  - Thêm Mã Tinh, Không Vong, Bát Thần Địa bàn (Ám thần), Ám Can; xử lý Thiên Cầm đi kèm Thiên Nhuế, Trung cung gửi Khôn 2, giờ Lục Giáp, Phục ngâm và Phản ngâm.
  - Sửa Can Chi ngày bị lệch (ví dụ 01/10/1949 trước ra Đinh Hợi, nay đúng là Giáp Tý).
- Dưới bàn có mục diễn giải kết quả ghi dưới bàn; thêm hai tra cứu nhanh Phù đầu và Tuần thủ – Không Vong – Mã Tinh.
- Dụng thần dò đúng các ký hiệu ghi trong nhãn (Bệnh tật, Hôn nhân, Thất vật, Tài vận, Gia trạch, Học tập, Thể thao, Xuất hành). Chọn ngày bỏ qua ngày có cung Dụng thần gặp Không Vong.
- Thêm bài Kiến Thức phương pháp lập trận; cập nhật bài Định cục và Cấu trúc bàn.
- Máy chủ trung gian AI nhận thêm Ám Can, Ám thần, Mã Tinh, Không Vong. Nếu đã dán `worker.js` lên Cloudflare, cần dán lại bản mới.
- Thêm `tests/test_kymon.mjs` vào kiểm tra tự động.
- Thêm `MO-TA-NOI-DUNG.md`: mô tả nội dung `index.html` theo từng trang, công cụ, dữ liệu tra và các điểm cần rà lại.

## 2026-11-16

- Thêm `server.py` để chạy thử trang trên máy.
- `build.py --site <thư mục>` ghi thư mục đưa lên mạng (trang chính, trang 404, `robots.txt`).
- Quy trình GitHub Pages tự chạy khi nhánh `main` thay đổi.
- Thêm hướng dẫn `KHOI-CHAY.md`.
- Thêm phần "Luận giải bằng AI" (tùy chọn): máy chủ trung gian `worker/` giữ khóa OpenAI, trang gọi qua `AI_ENDPOINT`. Mặc định tắt.
- `build.py --demo` ghi `demo.html`: bản chạy thử có nút AI trả về nội dung minh họa, không gọi dịch vụ nào.

## 2026-11-15

- Đưa trang Trận Pháp Kỳ Môn vào kho; ghi rõ bản quyền và nguồn tham khảo.
- Mọi nút và liên kết trở thành liên kết sâu `#/<trang>/<mục>?<tham số>`, dẫn tới nội dung có thật.
- Thêm trang Đăng Ký, bốn bước hướng dẫn sử dụng và chế độ Chọn ngày gợi ý ngày trong 10 ngày tới.
- Đổi giấy phép sang độc quyền (bảo lưu mọi quyền); đặt email nhận đăng ký.
- Tách trang thành các tệp nguồn (`src/`, `assets/`, `content/`) và dựng lại bằng `build.py`.
- Bài Kiến Thức viết bằng Markdown; thêm hai bài "Can Chi & Ngũ hành" và "Tam Kỳ – Lục Nghi".
- Thêm `tests/check_site.py` và kiểm tra tự động khi đẩy mã.
