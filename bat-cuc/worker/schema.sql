-- Cơ sở dữ liệu D1 của Bát Cực Linh Số. Chạy lại an toàn (IF NOT EXISTS).
CREATE TABLE IF NOT EXISTS nguoi_dung (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  tai_khoan TEXT NOT NULL UNIQUE,          -- số điện thoại hoặc email, đã chuẩn hóa
  ten TEXT NOT NULL DEFAULT '',
  mat_khau TEXT NOT NULL,                  -- pbkdf2$vòng$muối$băm
  free_p4_dung INTEGER NOT NULL DEFAULT 0, -- 1 = đã dùng lượt miễn phí Phần 4
  luot_que INTEGER NOT NULL DEFAULT 0,     -- số quẻ đã trả tiền, chưa dùng
  vip_den INTEGER NOT NULL DEFAULT 0,      -- hạn VIP (ms từ 1970), 0 = chưa có
  tao_luc INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS phien (
  token_bam TEXT PRIMARY KEY,              -- SHA-256 của token, không lưu token gốc
  nguoi_id INTEGER NOT NULL,
  het_han INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS phien_nguoi ON phien(nguoi_id);

CREATE TABLE IF NOT EXISTS don (
  ma TEXT PRIMARY KEY,                     -- mã nội dung chuyển khoản, ví dụ BCLSA1B2C3
  nguoi_id INTEGER NOT NULL,
  loai TEXT NOT NULL,                      -- que | vip
  so_tien INTEGER NOT NULL,
  trang_thai TEXT NOT NULL DEFAULT 'cho',  -- cho | da-tt
  tao_luc INTEGER NOT NULL,
  tt_luc INTEGER,
  sepay_id INTEGER
);
CREATE INDEX IF NOT EXISTS don_nguoi ON don(nguoi_id, tao_luc);

CREATE TABLE IF NOT EXISTS giao_dich (
  sepay_id INTEGER PRIMARY KEY,            -- id giao dịch SePay: chống ghi nhận hai lần
  ma_don TEXT,
  so_tien INTEGER NOT NULL,
  noi_dung TEXT,
  ket_qua TEXT NOT NULL,                   -- da-cong | khong-khop | thieu-tien
  nhan_luc INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS lich_su (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  nguoi_id INTEGER NOT NULL,
  chuyen_de TEXT NOT NULL,
  cach_tinh TEXT NOT NULL,                 -- mien-phi | vip | que
  luc INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS lich_su_nguoi ON lich_su(nguoi_id, luc);
