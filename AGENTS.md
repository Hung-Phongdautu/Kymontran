# Hướng dẫn cho AI agent (VS Code, Antigravity…)

Kho này chứa hai app của Vocai:

- **Giải mã vận mệnh** (`bat-cuc/`): app điện thoại giải mã số theo Bát Cực Linh Số, Cloudflare Worker + D1 + SePay.
  **Đọc [`bat-cuc/AGENTS.md`](bat-cuc/AGENTS.md) trước khi sửa** bất cứ tệp nào trong `bat-cuc/`.
- **Trận Pháp Kỳ Môn** (gốc kho: `lib/`, `views/`, `worker/`, `build.py`…): xem `README.md` và `KHOI-CHAY.md`.

Quy tắc chung:

- `npm test` phải đạt hết trước khi commit.
- Gộp vào `main` sẽ tự triển khai lên vocai.dev qua GitHub Actions. Làm việc trên nhánh riêng.
- Không commit bí mật (token Cloudflare, khóa SePay, `.dev.vars`).
