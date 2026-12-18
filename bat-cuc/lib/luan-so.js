// © 2026 Vocai — Giải mã vận mệnh. Bảo lưu mọi quyền — xem tệp LICENSE ở gốc kho.
// Bộ máy Giải mã vận mệnh (phương pháp Bát Cực Linh Số). Chạy ở máy chủ (Worker) để nội dung các phần trả phí
// không nằm trong mã của trang. Mỗi chuyên đề nhận dữ liệu người hỏi và trả về một bài giải mã
// dạng khối (tiêu đề, đoạn văn, bảng, danh sách) để trang tự trình bày.
import KM from "../../lib/b01-tu-tru.js";
import {
  SAO, THU_TU_SAO, CAP_SO, NHAN_CAP, TO_HOP, SO_DON_CUOI, SO_VI_TRI_3, SO_VI_TRI_5, KHONG_NAM_SAO,
  DUOI_NU, HON_BIEN, HOA_GIAI, LAC_THU_DUONG, HANH_SO, QUE, CUU_TINH, DIA_CHI, THIEN_CAN,
  TRUONG_SINH, TRUONG_SINH_Y, NOI_TRUONG_SINH,
} from "./du-lieu.js";

/** Danh mục chuyên đề. phan: 4 (1 lượt miễn phí rồi trả theo quẻ), 5 (cần VIP), 6 và 7 (cần VIP + trả theo quẻ). */
export const CHUYEN_DE = {
  "p4-luan-so": { phan: 4, ten: "Giải mã vận mệnh tổng hợp (SĐT · Căn cước · Biển số)", chuong: "Ch.29–38", can: ["sdt"] },
  "p5-tu-truong": { phan: 5, ten: "Phân tích sâu từng từ trường", chuong: "Ch.39–48", can: ["sdt"] },
  "p5-cap-so": { phan: 5, ten: "Cặp số đặc biệt và số lặp", chuong: "Ch.49, 56–64", can: ["sdt"] },
  "p5-cai-van": { phan: 5, ten: "Điều chỉnh từ trường cải vận & số may mắn", chuong: "Ch.50–53", can: ["sdt", "ngaySinh"] },
  "p5-hon-nhan": { phan: 5, ten: "Từ trường hôn nhân (nam – nữ)", chuong: "Ch.54–55, 75", can: ["sdt", "gioiTinh"] },
  "p5-tuong-y": { phan: 5, ten: "Tượng ý chữ số, Ngũ hành và Âm Dương", chuong: "Ch.65–78", can: ["sdt"] },
  "p6-khong-nam": { phan: 6, ten: "Số 0 và 5 trong từng từ trường", chuong: "Ch.80–89", can: ["sdt"] },
  "p6-chu-de": { phan: 6, ten: "Mật mã từ trường theo chủ đề & chế ước", chuong: "Ch.90–91", can: ["sdt"] },
  "p6-tam-so": { phan: 6, ten: "Tam số thành tượng & quy trình án lệ", chuong: "Ch.92–95", can: ["sdt"] },
  "pl-menh-quai": { phan: 7, ten: "Phụ lục: Tam nguyên mệnh, Cửu tinh và hôn phối", chuong: "Phụ lục", can: ["ngaySinh", "gioiTinh"] },
};

export class LoiDuLieu extends Error {}

const MUC_TIEU = { "tai-van": "Tài vận", "cong-viec": "Công việc, sự nghiệp", "hon-nhan": "Hôn nhân, tình cảm", "suc-khoe": "Sức khỏe, quan hệ", "tong-quan": "Tổng quan" };
const HON_NHAN = { "doc-than": "Độc thân", "ket-hon": "Đã kết hôn", "ly-hon": "Đã ly hôn", "khac": "Khác" };

const chu = (v, max = 80) => (typeof v === "string" ? v.replace(/\s+/g, " ").trim().slice(0, max) : "");
const soOnly = (v) => String(v || "").replace(/\D/g, "");
const tenSao = (ma) => SAO[ma].ten;
const dsTen = (arr) => arr.map(tenSao).join(", ");

// ---------------------------------------------------------------- chuẩn hóa dữ liệu

/** Đọc và kiểm tra dữ liệu người hỏi; ném LoiDuLieu nếu thiếu hoặc sai. */
export function chuanHoa(input, can = [], homNay = new Date()) {
  if (!input || typeof input !== "object") throw new LoiDuLieu("Thiếu dữ liệu.");
  const d = {
    hoTen: chu(input.hoTen, 60), gioiTinh: input.gioiTinh === "nu" ? "nu" : input.gioiTinh === "nam" ? "nam" : "",
    ngheNghiep: chu(input.ngheNghiep, 60), honNhan: HON_NHAN[input.honNhan] ? input.honNhan : "",
    mucDichSdt: chu(input.mucDichSdt, 60), cachDoiSdt: input.cachDoiSdt === "du" ? "du" : "bo0",
    cachDoiCccd: input.cachDoiCccd === "du12" ? "du12" : "bo3",
    mucTieu: Array.isArray(input.mucTieu) ? input.mucTieu.filter((m) => MUC_TIEU[m]) : [],
  };
  if (!d.mucTieu.length) d.mucTieu = ["tong-quan"];

  // Ngày sinh dương lịch YYYY-MM-DD, giờ sinh HH:MM (không bắt buộc).
  const ns = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(input.ngaySinh || ""));
  if (ns) {
    const [y, m, dd] = [+ns[1], +ns[2], +ns[3]];
    const t = new Date(Date.UTC(y, m - 1, dd));
    if (t.getUTCMonth() !== m - 1 || y < 1900 || t > homNay) throw new LoiDuLieu("Ngày sinh không hợp lệ.");
    d.ngaySinh = { y, m, d: dd };
    const gs = /^(\d{2}):(\d{2})$/.exec(String(input.gioSinh || ""));
    if (gs && +gs[1] < 24 && +gs[2] < 60) d.gioSinh = { h: +gs[1], mi: +gs[2] };
  }

  // Số điện thoại: bỏ +84 / 84 / số 0 đầu để còn số thuê bao (mặc định), hoặc đọc đủ.
  let sdt = soOnly(input.sdt);
  if (sdt) {
    if (sdt.length < 6 || sdt.length > 15) throw new LoiDuLieu("Số điện thoại cần từ 6 đến 15 chữ số.");
    d.sdtGoc = sdt;
    if (d.cachDoiSdt === "bo0") {
      if (sdt.startsWith("84") && sdt.length >= 11) sdt = sdt.slice(2);
      else if (sdt.startsWith("0")) sdt = sdt.slice(1);
    }
    d.sdt = sdt;
  }
  const cccd = soOnly(input.cccd);
  if (cccd) {
    if (cccd.length < 9 || cccd.length > 12) throw new LoiDuLieu("Số căn cước cần 9 đến 12 chữ số.");
    d.cccdGoc = cccd;
    d.cccd = d.cachDoiCccd === "bo3" && cccd.length === 12 ? cccd.slice(3) : cccd;
  }
  const bs = String(input.bienSo || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
  if (bs) {
    if (bs.length < 4 || bs.length > 12) throw new LoiDuLieu("Biển số không hợp lệ.");
    d.bienSoGoc = chu(input.bienSo, 20).toUpperCase();
    d.bienSo = doiBienSo(bs);
  }
  if (input.doiPhuong && typeof input.doiPhuong === "object") {
    const p = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(input.doiPhuong.ngaySinh || ""));
    const g = input.doiPhuong.gioiTinh === "nu" ? "nu" : input.doiPhuong.gioiTinh === "nam" ? "nam" : "";
    if (p && g) d.doiPhuong = { ngaySinh: { y: +p[1], m: +p[2], d: +p[3] }, gioiTinh: g, hoTen: chu(input.doiPhuong.hoTen, 60) };
  }

  for (const k of can) {
    if (!d[k]) {
      const ten = { sdt: "số điện thoại", ngaySinh: "ngày sinh", gioiTinh: "giới tính" }[k] || k;
      throw new LoiDuLieu(`Chuyên đề này cần ${ten}.`);
    }
  }
  return d;
}

/**
 * Biển số: bỏ phần mã tỉnh (hai số đầu) như giáo trình bỏ tên tỉnh (Ch.33),
 * chữ cái đổi thành số thứ tự hai chữ số (A = 01, B = 02 … Z = 26).
 */
export function doiBienSo(bs) {
  const conLai = /^\d{2}[A-Z]/.test(bs) ? bs.slice(2) : bs;
  const chuCai = conLai.replace(/\d/g, "").split("");
  const so = conLai.replace(/[A-Z]/g, (c) => String(c.charCodeAt(0) - 64).padStart(2, "0"));
  return { so, chuCai };
}

// ---------------------------------------------------------------- đọc chuỗi từ trường

/**
 * Đọc một dãy số thành chuỗi từ trường. Hai chữ số "thật" (khác 0 và 5) liền nhau tạo một cặp;
 * 0 và 5 nằm giữa không tạo cặp mà làm ẩn (0) hoặc làm hiện, tăng cường (5) cặp đó (Ch.24–26).
 */
export function docChuoi(so) {
  const ds = String(so).split("").map(Number);
  const thuc = [];
  ds.forEach((c, i) => { if (c !== 0 && c !== 5) thuc.push(i); });
  const doan = [];
  for (let k = 0; k + 1 < thuc.length; k++) {
    const i = thuc[k], j = thuc[k + 1];
    const giua = ds.slice(i + 1, j);
    const a = ds[i], b = ds[j];
    const [ma, cap] = CAP_SO[`${a}${b}`];
    doan.push({
      so: ds.slice(i, j + 1).join(""), cap: `${a}${b}`, sao: ma, capDo: cap,
      an: giua.includes(0), hien: giua.includes(5), viTri: i, cuoi: j,
    });
  }
  const dau05 = thuc.length ? ds.slice(0, thuc[0]).join("") : ds.join("");
  const duoi05 = thuc.length ? ds.slice(thuc[thuc.length - 1] + 1).join("") : "";
  return { so: ds.join(""), chuSo: ds, doan, dau05, duoi05, soKhong: ds.filter((c) => c === 0).length, soNam: ds.filter((c) => c === 5).length };
}

/** Năng lượng của một đoạn: cấp 1 = 4 điểm … cấp 4 = 1 điểm; 5 tăng, 0 giảm; đoạn cuối nặng hơn (Ch.29). */
function nangLuong(dc, idx, tong) {
  let e = 5 - dc.capDo;
  if (dc.hien) e *= 1.5;
  if (dc.an) e *= 0.5;
  if (idx >= tong - 2) e *= 1.5;
  return e;
}

/** Tổng hợp chuỗi: năng lượng từng sao, sao mạnh nhất, sao kết cục, các chỉ số tham khảo. */
export function tongHop(chuoi) {
  const nl = Object.fromEntries(THU_TU_SAO.map((m) => [m, 0]));
  const dem = Object.fromEntries(THU_TU_SAO.map((m) => [m, 0]));
  chuoi.doan.forEach((dc, i) => { nl[dc.sao] += nangLuong(dc, i, chuoi.doan.length); dem[dc.sao]++; });
  const coMat = THU_TU_SAO.filter((m) => dem[m]);
  const manhNhat = [...coMat].sort((a, b) => nl[b] - nl[a])[0];
  const ketCuc = chuoi.doan.length ? chuoi.doan[chuoi.doan.length - 1] : null;
  // Ketcục thật: nếu đoạn cuối là Phục Vị thì kéo dài sao đứng trước (Ch.22).
  let saoKet = ketCuc && ketCuc.sao;
  for (let i = chuoi.doan.length - 1; i >= 0 && saoKet === "phuc-vi"; i--) saoKet = chuoi.doan[i].sao;
  const cat = THU_TU_SAO.filter((m) => SAO[m].cat && m !== "phuc-vi").reduce((s, m) => s + nl[m], 0);
  const hung = THU_TU_SAO.filter((m) => !SAO[m].cat).reduce((s, m) => s + nl[m], 0);
  const truc = (cong, tru) => {
    const c = cong.reduce((s, m) => s + nl[m], 0), t = tru.reduce((s, m) => s + nl[m], 0);
    return Math.max(5, Math.min(95, Math.round(55 + (c - t) * 2.5)));
  };
  let diem = Math.round(50 + ((cat - hung) / Math.max(1, cat + hung)) * 40);
  if (ketCuc && !SAO[saoKet].cat) diem -= 8;
  if (chuoi.duoi05.includes("0")) diem -= 8;
  if (ketCuc && SAO[saoKet].cat && !chuoi.duoi05.includes("0")) diem += 6;
  diem = Math.max(5, Math.min(98, diem));
  return {
    nl, dem, coMat, manhNhat, ketCuc, saoKet, diem,
    truc: {
      "Tài vận": truc(["thien-y"], ["tuyet-menh", "ngu-quy"]),
      "Sự nghiệp": truc(["dien-nien"], ["luc-sat", "ngu-quy"]),
      "Quý nhân": truc(["sinh-khi"], ["hoa-hai"]),
      "Tình cảm": truc(["thien-y", "sinh-khi"], ["luc-sat", "ngu-quy", "tuyet-menh"]),
      "Sức khỏe": truc(["dien-nien", "thien-y", "sinh-khi"], ["hoa-hai", "ngu-quy", "tuyet-menh", "luc-sat"]),
    },
  };
}

const xepLoai = (diem) => (diem >= 75 ? "Cát" : diem >= 60 ? "Khá" : diem >= 45 ? "Bình hòa" : diem >= 30 ? "Cần điều chỉnh" : "Hung, nên cân nhắc đổi");

// ---------------------------------------------------------------- tứ trụ, tuổi, trường sinh

const can60 = (i) => THIEN_CAN[i % 10] + " " + DIA_CHI[i % 12].ten;

function tuoi(ns, homNay) {
  let t = homNay.getUTCFullYear() - ns.y;
  if (homNay.getUTCMonth() + 1 < ns.m || (homNay.getUTCMonth() + 1 === ns.m && homNay.getUTCDate() < ns.d)) t--;
  return t;
}

function giaiDoanTuoi(t) {
  if (t < 18) return "dưới 18 tuổi: trọng tâm học hành, sức khỏe.";
  if (t < 25) return "18–25 tuổi: trọng tâm học tập, định hướng nghề.";
  if (t < 40) return "25–40 tuổi: trọng tâm sự nghiệp, hôn nhân và tích lũy.";
  if (t < 60) return "40–60 tuổi: trọng tâm giữ tài và sức khỏe.";
  return "trên 60 tuổi: trọng tâm sức khỏe, an nhàn, gia đạo.";
}

/** Tứ trụ theo lịch tiết khí (dùng bộ máy lịch sẵn có của kho), giờ Việt Nam. */
export function tuTru(ns, gs) {
  const h = gs ? gs.h : 12, mi = gs ? gs.mi : 0;
  const ms = Date.UTC(ns.y, ns.m - 1, ns.d, h - 7, mi);
  const r = KM.B1.tinh(new Date(ms), { muiGio: "Asia/Ho_Chi_Minh" });
  return { nam: r.tuTru.nam, thang: r.tuTru.thang, ngay: r.tuTru.ngay, gio: gs ? r.tuTru.gio : null };
}

/** Giai đoạn Trường Sinh của Can năm tại một Địa Chi (Can dương thuận, Can âm nghịch) (Ch.37). */
export function truongSinh(can, chi) {
  const goc = NOI_TRUONG_SINH[can];
  const buoc = can % 2 === 0 ? (chi - goc + 12) % 12 : (goc - chi + 12) % 12;
  return TRUONG_SINH[buoc];
}

// ---------------------------------------------------------------- căn cước theo tuổi

/** Mỗi cặp số căn cước ứng một khoảng tuổi: cặp đầu 1–10 tuổi, mỗi cặp sau 5 năm (Ch.32). */
export function vanCccd(so, tuoiHienTai) {
  const ds = so.split("");
  const vong = [...ds, ds[0]];
  const ra = [];
  for (let i = 0; i + 1 < vong.length; i++) {
    const tu = i === 0 ? 1 : 5 * i + 5, den = i === 0 ? 10 : 5 * i + 10;
    const cap = vong[i] + vong[i + 1];
    let y;
    const thuc = (c) => c !== "0" && c !== "5";
    if (cap.includes("5") || cap === "00") y = { ten: "Phục Vị (0/5)", sao: "phuc-vi" };
    else if (cap.includes("0")) {
      // 01, 02, 06: mượn số thật phía trước; 60, 10: mượn số thật phía sau (Ch.32).
      let ke = null;
      if (cap[0] === "0") { for (let k = i - 1; k >= 0; k--) if (thuc(vong[k])) { ke = vong[k] + cap[1]; break; } }
      else { for (let k = i + 2; k < vong.length; k++) if (thuc(vong[k])) { ke = cap[0] + vong[k]; break; } }
      const tra = ke && CAP_SO[ke];
      y = tra ? { ten: tenSao(tra[0]) + " (xem " + ke + ")", sao: tra[0], muon: true } : { ten: "Phục Vị (0/5)", sao: "phuc-vi" };
    } else y = { ten: tenSao(CAP_SO[cap][0]), sao: CAP_SO[cap][0] };
    ra.push({ cap, tu, den, ...y, hienTai: tuoiHienTai != null && tuoiHienTai >= tu && tuoiHienTai < den });
  }
  return ra;
}

const Y_VAN_CCCD = {
  "tuyet-menh": "Dám liều, thích đầu tư; cẩn thận khi ký giấy tờ, kiện tụng.",
  "hoa-hai": "Chú ý sức khỏe, miễn dịch; phạm tiểu nhân.",
  "ngu-quy": "Biến động, suy nghĩ nhiều; chú ý tim mạch, va chạm chảy máu.",
  "luc-sat": "Tâm trạng không vui, do dự; dễ hút đào hoa lệch.",
  "thien-y": "Tài vận khá, thời điểm tốt để kết hôn.",
  "dien-nien": "Năng lực, công việc thăng tiến; áp lực cũng lớn.",
  "sinh-khi": "Có nhân duyên, quý nhân, vui vẻ.",
  "phuc-vi": "Có phần bị động, hay suy tính, dậm chân.",
};

// ---------------------------------------------------------------- khối trình bày

const doan = (tieuDe, ...cau) => ({ tieuDe, doan: cau.flat().filter(Boolean) });
const bang = (tieuDe, cot, dong, ghiChu) => ({ tieuDe, bang: { cot, dong }, doan: ghiChu ? [ghiChu] : [] });
const ds = (tieuDe, muc, moDau) => ({ tieuDe, doan: moDau ? [moDau] : [], danhSach: muc.filter(Boolean) });

function bangChuoi(chuoi, tieuDe = "Chuỗi từ trường (đọc từ trái sang phải)") {
  return bang(tieuDe, ["#", "Nhóm số", "Từ trường", "Cấp", "0 / 5"],
    chuoi.doan.map((dc, i) => [String(i + 1), dc.so, tenSao(dc.sao) + " " + SAO[dc.sao].hanh, NHAN_CAP[dc.capDo],
      dc.an && dc.hien ? "0 ẩn + 5 hiện" : dc.an ? "0 — ẩn, giảm" : dc.hien ? "5 — hiện, tăng" : "—"]));
}

function khoiThongTin(d, tieuDe = "I. THÔNG TIN NGƯỜI CẦN GIẢI MÃ", homNay) {
  const dong = [];
  if (d.hoTen) dong.push(["Họ tên", d.hoTen]);
  if (d.ngaySinh) {
    const ns = `${d.ngaySinh.d}/${d.ngaySinh.m}/${d.ngaySinh.y}`;
    dong.push(["Ngày giờ sinh (dương lịch)", d.gioSinh ? `${ns} ${String(d.gioSinh.h).padStart(2, "0")}:${String(d.gioSinh.mi).padStart(2, "0")}` : `${ns} (chưa có giờ sinh)`]);
    const t = tuoi(d.ngaySinh, homNay);
    dong.push(["Tuổi hiện tại", `${t} tuổi – ${giaiDoanTuoi(t)}`]);
  }
  if (d.gioiTinh) dong.push(["Giới tính", d.gioiTinh === "nu" ? "Nữ" : "Nam"]);
  if (d.ngheNghiep) dong.push(["Nghề nghiệp", d.ngheNghiep]);
  if (d.honNhan) dong.push(["Hôn nhân", HON_NHAN[d.honNhan]]);
  if (d.sdtGoc) dong.push(["Số điện thoại", nhomSdt(d.sdtGoc) + (d.mucDichSdt ? ` (${d.mucDichSdt})` : "")]);
  if (d.cccdGoc) dong.push(["Căn cước", d.cccdGoc]);
  if (d.bienSoGoc) dong.push(["Biển số xe", d.bienSoGoc]);
  dong.push(["Mục tiêu xem sâu", d.mucTieu.map((m) => MUC_TIEU[m]).join(", ")]);
  const thieu = [!d.ngaySinh && "ngày sinh", d.ngaySinh && !d.gioSinh && "giờ sinh (chưa đủ trụ Giờ)", !d.gioiTinh && "giới tính", !d.honNhan && "tình trạng hôn nhân", !d.ngheNghiep && "nghề nghiệp"].filter(Boolean);
  return bang(tieuDe, null, dong, thieu.length ? `Dữ liệu còn thiếu: ${thieu.join(", ")}. Các nhận định liên quan sẽ kém chính xác hơn.` : "");
}

function nhomSdt(s) {
  return s.length === 10 ? `${s.slice(0, 4)}.${s.slice(4, 7)}.${s.slice(7)}` : s;
}

function khoiTuTru(d) {
  if (!d.ngaySinh) return null;
  const tt = tuTru(d.ngaySinh, d.gioSinh);
  const canNam = tt.nam % 10;
  const tru = [["Năm", tt.nam], ["Tháng", tt.thang], ["Ngày", tt.ngay], ["Giờ", tt.gio]];
  const k = bang("II. TỨ TRỤ ĐỐI CHIẾU NỀN TẢNG MỆNH LÝ", tru.map(([t]) => "Trụ " + t),
    [tru.map(([, v]) => (v == null ? "—" : can60(v))),
      tru.map(([, v]) => (v == null ? "—" : `${truongSinh(canNam, v % 12)}`))]);
  const chiNam = DIA_CHI[tt.nam % 12];
  k.doan.push(`Dòng thứ hai là giai đoạn Trường Sinh của Can năm (${THIEN_CAN[canNam]}) tại từng trụ — dương thuận, âm nghịch (Ch.37).`);
  k.doan.push(`Năm ${chiNam.ten} (${chiNam.con}), hành ${chiNam.hanh}; bộ vị cần giữ gìn: ${chiNam.tang} (Ch.36). Trụ Năm ở giai đoạn ${truongSinh(canNam, tt.nam % 12)}: ${TRUONG_SINH_Y[truongSinh(canNam, tt.nam % 12)]}.`);
  return k;
}

// ---------------------------------------------------------------- PHẦN 4: luận số tổng hợp

function batTuyetChieu(chuoi, th) {
  const d = chuoi.doan;
  const dau = d.slice(0, Math.ceil(d.length / 3)), giua = d.slice(Math.ceil(d.length / 3), Math.ceil((2 * d.length) / 3)), cuoi = d.slice(Math.ceil((2 * d.length) / 3));
  const tom = (arr) => (arr.length ? [...new Set(arr.map((x) => tenSao(x.sao)))].join(" → ") : "—");
  const manh = d.filter((x) => x.capDo === 1);
  const muc = [];
  muc.push(`Tuyệt chiêu 1 – Đơn đao trực nhập: năng lượng chảy từ trái sang phải, từ hiện tượng đến kết quả. Khởi đầu: ${tom(dau)}; quá trình: ${tom(giua)}; kết quả: ${tom(cuoi)}.`);
  muc.push(`Tuyệt chiêu 2 – Năng lượng mạnh nhất: ${manh.length ? "tổ hợp cấp mạnh nhất " + manh.map((x) => x.so + " (" + tenSao(x.sao) + ")").join(", ") + "; " : ""}từ trường xuất hiện dày nhất là ${tenSao(th.manhNhat)} (${th.dem[th.manhNhat]} lần); ba số đuôi ${chuoi.so.slice(-3)} là nơi năng lượng tập trung nhất.`);
  const xamNhap = [];
  xamNhap.push(th.dem["thien-y"] ? `tiền tài và hôn nhân có điểm vào (Thiên Y ×${th.dem["thien-y"]})` : "thiếu Thiên Y: tài vận chưa lý tưởng, kiếm tiền vất vả, hôn nhân khó hòa hợp (Ch.26)");
  xamNhap.push(th.dem["dien-nien"] ? `công việc có trụ đỡ (Diên Niên ×${th.dem["dien-nien"]})` : "thiếu Diên Niên: năng lực khó được ghi nhận, giữ tiền kém");
  xamNhap.push(th.dem["sinh-khi"] ? `có quý nhân (Sinh Khí ×${th.dem["sinh-khi"]})` : "thiếu Sinh Khí: ít người giúp, việc gì cũng tự gánh (Ch.26)");
  if (th.dem["tuyet-menh"] || th.dem["ngu-quy"]) xamNhap.push(`điểm tiêu cực về tiền: ${["tuyet-menh", "ngu-quy"].filter((m) => th.dem[m]).map(tenSao).join(", ")}`);
  muc.push("Tuyệt chiêu 3 – Điểm xâm nhập: " + xamNhap.join("; ") + ".");
  return ds("IV. BA TUYỆT CHIÊU PHÂN TÍCH", muc);
}

function khoiToHop(chuoi, tieuDe = "V. TỔ HỢP NĂNG LƯỢNG NỐI TIẾP") {
  const daCo = new Set();
  const muc = [];
  for (let i = 0; i + 1 < chuoi.doan.length; i++) {
    const a = chuoi.doan[i], b = chuoi.doan[i + 1];
    const k = a.sao + ">" + b.sao;
    if (daCo.has(k)) continue;
    daCo.add(k);
    const y = TO_HOP[b.sao] && TO_HOP[b.sao][a.sao];
    if (y) muc.push(`${a.so}${b.so.slice(1)} — ${tenSao(a.sao)} + ${tenSao(b.sao)}: ${y}`);
  }
  return ds(tieuDe, muc, "Sao đứng trước là nguyên nhân, sao đứng sau là kết quả (Ch.22).");
}

/** Cảnh báo theo quy luật phân tích (Ch.24–26). */
function canhBao(chuoi, th, gioiTinh) {
  const so = chuoi.so, muc = [];
  if (chuoi.duoi05.startsWith("0") || so.endsWith("0")) muc.push("Số đuôi là 0: 'tứ đại đều không' — tài phú, sự nghiệp, tình cảm, sức khỏe dần hao hụt khi dùng lâu (Ch.26).");
  if (th.ketCuc && !SAO[th.saoKet].cat) muc.push(`Kết cục là hung tinh ${tenSao(th.saoKet)}: tiền nhanh đi, khó giữ; tình cảm dễ trắc trở (Ch.26).`);
  if (chuoi.soKhong >= 2) muc.push(`Có ${chuoi.soKhong} số 0: hao nguyên khí, dễ mệt, bỏ ra nhiều mà người khác hưởng (Ch.26).`);
  if (gioiTinh === "nu" && /19|91/.test(so)) muc.push("Nữ dùng 19/91: dễ cường thế, áp lực, hôn nhân khó thuận (Ch.26).");
  const duoi3 = so.slice(-3);
  if (/618|816/.test(duoi3)) muc.push("Đuôi có Lục Sát + Ngũ Quỷ (618/816): đào hoa lệch mạnh (Ch.26).");
  if (/218|812|124|421/.test(so)) muc.push("Có Tuyệt Mệnh + Ngũ Quỷ: cần giữ gìn sức khỏe lâu dài (Ch.26).");
  const hb = HON_BIEN.filter((h) => so.includes(h));
  if (hb.length) muc.push(`Có ${hb.join(", ")}: dùng trên 3 năm dễ có tình cảm thầm kín, người thứ ba (Ch.24, 26).`);
  if (!th.dem["sinh-khi"]) muc.push("Không có Sinh Khí: thiếu quý nhân, cuộc sống vất vả.");
  if (!th.dem["thien-y"]) muc.push("Không có Thiên Y: tài vận không lý tưởng.");
  return muc;
}

function khoiDuoi(chuoi, th, tieuDe = "VI. SỐ ĐUÔI VÀ MẬT MÃ TÂM KINH") {
  const so = chuoi.so, muc = [];
  const cuoi = so[so.length - 1];
  muc.push(`Chữ số cuối "${cuoi}": ${SO_DON_CUOI[cuoi]}`);
  if (so.length >= 3) muc.push(`Chữ số thứ ba từ cuối "${so[so.length - 3]}": ${SO_VI_TRI_3[so[so.length - 3]]}`);
  if (so.length >= 5) muc.push(`Chữ số thứ năm từ cuối "${so[so.length - 5]}": ${SO_VI_TRI_5[so[so.length - 5]]}`);
  if (th.ketCuc) {
    const thuHang = { "dien-nien": "tốt nhất (hiểu năng lực, biết giữ tài)", "thien-y": "tốt thứ hai (biết kiếm tiền, hiểu tình cảm)", "sinh-khi": "tốt thứ ba (vui vẻ, nhiều bạn)" }[th.saoKet];
    muc.push(`Kết cục ${tenSao(th.saoKet)}: ${thuHang ? "đuôi " + thuHang : SAO[th.saoKet].cat ? "đuôi chờ đợi, kéo dài" : "hung tinh làm đuôi — kết tập sẽ ác hóa, nên điều chỉnh"} (Ch.28).`);
    if (th.ketCuc.sao === "phuc-vi" || chuoi.duoi05.includes("5")) muc.push("Có Phục Vị hoặc số 5 phía sau: giữ và kéo dài năng lượng của sao kết cục.");
  }
  return ds(tieuDe, muc);
}

function khoiMucTieu(d, chuoi, th) {
  const truong = { "tai-van": "taiVan", "cong-viec": "suNghiep", "hon-nhan": "honNhan", "suc-khoe": "sucKhoe" };
  const khoi = [];
  const theoNl = [...th.coMat].sort((a, b) => th.nl[b] - th.nl[a]);
  for (const m of d.mucTieu) {
    if (m === "tong-quan") continue;
    const muc = theoNl.slice(0, 4).map((s) => `${tenSao(s)} (${s === th.saoKet ? "kết cục" : "×" + th.dem[s]}): ${SAO[s][truong[m]]}`);
    khoi.push(ds(`Luận theo mục tiêu — ${MUC_TIEU[m]}`, muc));
  }
  return khoi;
}

function khoiCccd(d, homNay, tieuDe = "VII. CĂN CƯỚC — VẬN THẾ THEO TUỔI") {
  if (!d.cccd) return null;
  const t = d.ngaySinh ? tuoi(d.ngaySinh, homNay) : null;
  const van = vanCccd(d.cccd, t);
  const k = bang(tieuDe, ["Cặp", "Tuổi", "Từ trường", "Ý nghĩa"],
    van.map((v) => [v.cap, `${v.tu}–${v.den}${v.hienTai ? " ◀ hiện tại" : ""}`, v.ten, Y_VAN_CCCD[v.sao]]),
    `Mã định danh luận vận: ${d.cccd} (${d.cachDoiCccd === "bo3" && d.cccdGoc.length === 12 ? "bỏ 3 số mã tỉnh, đọc từ số thứ 4" : "đọc đủ dãy"}). Mỗi cặp ứng khoảng 5 năm, thực tế ứng sớm khoảng 2 năm; mốc đổi năm là ngày 1/7 (Ch.32).`);
  const hienTai = van.find((v) => v.hienTai);
  if (hienTai && HOA_GIAI[hienTai.sao]) {
    const hg = HOA_GIAI[hienTai.sao];
    k.doan.push(`Đang đi vận ${hienTai.ten}: hậu thiên nên dùng ${tenSao(hg.bang)} trong số điện thoại, ví dụ ${hg.vd.join(", ")}. ${hg.y}`);
  }
  return k;
}

function khoiBienSo(d, tieuDe = "VIII. BIỂN SỐ XE") {
  if (!d.bienSo) return null;
  const c = docChuoi(d.bienSo.so);
  const k = bangChuoi(c, tieuDe);
  k.doan.push(`Biển ${d.bienSoGoc} đổi thành dãy ${d.bienSo.so} (bỏ mã tỉnh, chữ cái A = 01 … Z = 26) (Ch.33).`);
  const hung = c.doan.filter((x) => ["ngu-quy", "hoa-hai", "tuyet-menh", "luc-sat"].includes(x.sao));
  const y = { "ngu-quy": "tượng máu chảy", "hoa-hai": "tượng tranh cãi, sự cố", "tuyet-menh": "tượng va quẹt, phạt nguội", "luc-sat": "tượng sự cố trong xe" };
  if (hung.length) k.doan.push("Tổ hợp cần lái xe cẩn trọng: " + hung.map((x) => `${x.so} ${tenSao(x.sao)} – ${y[x.sao]}${x.hien ? " (có 5, tăng cường)" : ""}`).join("; ") + ".");
  const tot = c.doan.filter((x) => ["thien-y", "sinh-khi"].includes(x.sao));
  if (tot.length) k.doan.push("Tổ hợp lành: " + tot.map((x) => `${x.so} ${tenSao(x.sao)}`).join(", ") + " — lái xe có tài lộc, gặp quý nhân.");
  const chuTot = { A: "tốt", E: "rất tốt", H: "rất tốt", L: "tốt", J: "khá", R: "rất được", O: "rất được", D: "không tệ", G: "không tệ", Z: "không tệ", I: "khá" };
  const chuXau = { W: "không tốt", M: "không tốt", N: "không tốt", S: "không tốt", P: "không tốt", C: "không tốt", F: "không tốt", K: "không tốt", X: "không tốt", B: "không tốt lắm", T: "không tốt lắm", U: "không tốt lắm", V: "không tốt lắm", Y: "dùng riêng không tốt" };
  if (d.bienSo.chuCai.length) k.doan.push("Chữ cái: " + d.bienSo.chuCai.map((ch) => `${ch} ${chuTot[ch] || chuXau[ch] || "trung tính"}`).join(", ") + " (Ch.34).");
  k.doan.push("Biển số đẹp chỉ giảm xác suất sự cố; vẫn cần lái xe an toàn, bảo dưỡng định kỳ.");
  return k;
}

function luanP4(d, homNay) {
  const chuoi = docChuoi(d.sdt);
  const th = tongHop(chuoi);
  const khoi = [khoiThongTin(d, undefined, homNay), khoiTuTru(d)];
  const k3 = bangChuoi(chuoi, "III. MÃ LUẬN VẬN CỦA SỐ ĐIỆN THOẠI");
  k3.doan.unshift(`Dãy đem giải mã: ${chuoi.so}${d.cachDoiSdt === "bo0" && d.sdt !== d.sdtGoc ? " (bỏ số 0 / mã quốc gia ở đầu)" : ""}. Hai chữ số liền nhau tạo một từ trường; 0 và 5 xen giữa làm ẩn hoặc làm hiện từ trường đó.`);
  khoi.push(k3);
  khoi.push(batTuyetChieu(chuoi, th));
  khoi.push(khoiToHop(chuoi));
  khoi.push(khoiDuoi(chuoi, th));
  khoi.push(khoiCccd(d, homNay));
  khoi.push(khoiBienSo(d));
  khoi.push(...khoiMucTieu(d, chuoi, th));
  const cb = canhBao(chuoi, th, d.gioiTinh);
  khoi.push(bang("IX. CHỈ SỐ THAM KHẢO", ["Trục", "Điểm /100"], Object.entries(th.truc).map(([k, v]) => [k, String(v)]),
    `Đánh giá chung: ${th.diem}/100 — ${xepLoai(th.diem)}. Chỉ số tính từ cấp năng lượng, vị trí (đuôi nặng hơn) và 0/5; dùng để so sánh, không phải phán quyết.`));
  khoi.push(ds("X. KẾT LUẬN VÀ KHUYẾN NGHỊ", [
    `Từ trường chủ đạo: ${tenSao(th.manhNhat)} — ${SAO[th.manhNhat].tinhCach}`,
    th.ketCuc && `Kết cục: ${tenSao(th.saoKet)} — ${SAO[th.saoKet].taiVan}`,
    ...cb,
    ...th.coMat.filter((m) => !SAO[m].cat && HOA_GIAI[m]).map((m) => `Hóa giải ${tenSao(m)}: ${HOA_GIAI[m].y}`),
    "Muốn đi sâu từng từ trường, cặp số đặc biệt, cải vận và hôn nhân: xem Phần 5 (gói VIP).",
  ]));
  return { tieuDe: "GIẢI MÃ VẬN MỆNH QUA SỐ ĐIỆN THOẠI, CĂN CƯỚC VÀ BIỂN SỐ", khoi: khoi.filter(Boolean), diem: th.diem };
}

// ---------------------------------------------------------------- PHẦN 5

function luanP5TuTruong(d, homNay) {
  const chuoi = docChuoi(d.sdt), th = tongHop(chuoi);
  const khoi = [khoiThongTin(d, undefined, homNay), bangChuoi(chuoi, "II. CHUỖI TỪ TRƯỜNG")];
  const bangNl = bang("III. CƯỜNG ĐỘ TỪNG TỪ TRƯỜNG", ["Từ trường", "Ngũ hành", "Số lần", "Năng lượng"],
    THU_TU_SAO.map((m) => [tenSao(m), SAO[m].hanh, String(th.dem[m]), th.nl[m] ? th.nl[m].toFixed(1) : "—"]));
  khoi.push(bangNl);
  for (const m of [...th.coMat].sort((a, b) => th.nl[b] - th.nl[a])) {
    const s = SAO[m];
    const cac = chuoi.doan.filter((x) => x.sao === m).map((x) => `${x.so} (${NHAN_CAP[x.capDo]}${x.an ? ", ẩn" : ""}${x.hien ? ", hiện" : ""})`).join(", ");
    khoi.push(ds(`${s.ten} ${s.hanh} — chủ ${s.chu}`, [
      `Xuất hiện: ${cac}.`, `Tính cách: ${s.tinhCach}`, `Tài vận: ${s.taiVan}`, `Sự nghiệp: ${s.suNghiep}`,
      `Tình cảm: ${s.honNhan}`, `Sức khỏe: ${s.sucKhoe}`, `Điều chỉnh: ${s.hoaGiai}`,
    ]));
  }
  // Hung tinh chưa chắc đã hung (Ch.48, 72): hung tinh có cát tinh nối sau được chuyển hóa.
  const chuyen = [];
  chuoi.doan.forEach((x, i) => {
    const sau = chuoi.doan[i + 1];
    if (!SAO[x.sao].cat && sau && SAO[sau.sao].cat && sau.sao !== "phuc-vi") chuyen.push(`${x.so}${sau.so.slice(1)}: ${tenSao(x.sao)} được ${tenSao(sau.sao)} chuyển hóa — ${TO_HOP[sau.sao][x.sao]}`);
  });
  khoi.push(ds("Hung tinh chưa chắc đã hung (Ch.48, 72)", chuyen.length ? chuyen : ["Chưa có hung tinh nào được cát tinh đứng sau chuyển hóa."],
    "Hung tinh có cát tinh nối ngay phía sau thì năng lượng của nó được dẫn vào kết quả tốt; hung tinh đứng cuối thì cái hung được giữ lại."));
  return { tieuDe: "PHÂN TÍCH SÂU TỪNG TỪ TRƯỜNG", khoi };
}

const CAP_DAC_BIET = {
  "68": "68/86 (Ch.56): Thiên Y cấp 2 — tài lộc thuận, dễ được lòng người; đứng sau hung tinh thì là tiền đến sau vất vả.",
  "13": "13/31 (Ch.57): Thiên Y mạnh nhất — tài và tai đi cùng: tiền nhiều nhưng dễ bị lừa, huyết áp; cần Diên Niên giữ.",
  "16": "16/61 (Ch.58): Lục Sát mạnh nhất — cảm xúc, đào hoa; hóa giải bằng Diên Niên đặt sau (619, 1619).",
  "36": "36/63 (Ch.59): Ngũ Quỷ cấp 3 — 'ba mươi sáu kế', mưu trí; dùng đúng thì là trí tuệ, dùng sai thành tính toán.",
  "12": "12/21 (Ch.60): Tuyệt Mệnh mạnh nhất — quyết liệt, đầu tư lớn; có Thiên Y sau thì thắng lớn, ở đuôi thì rủi ro lớn.",
  "73": "73/37 (Ch.61): Tuyệt Mệnh cấp 4 — dân gian cho là số xấu, thực chất là đầu tư nhỏ, tiêu tiền vụn.",
  "84": "84/48 (Ch.61): Tuyệt Mệnh cấp 3 — đầu tư, chứng khoán; cần Thiên Y lớn phía sau (486) mới 'lấy nhỏ kiếm lớn'.",
};
const NHOM_DB = { "86": "68", "31": "13", "61": "16", "63": "36", "21": "12", "37": "73", "48": "84" };
const PHA_TAI = ["1029", "6092", "4081", "70365", "25190", "6721", "3196", "8321", "8733", "1208"];
const LUA_TIEN = ["10722", "4068", "2081", "9036", "1047", "7063", "3811", "8031", "7096", "9074"];

function luanP5CapSo(d, homNay) {
  const chuoi = docChuoi(d.sdt);
  const khoi = [khoiThongTin(d, undefined, homNay), bangChuoi(chuoi, "II. CHUỖI TỪ TRƯỜNG")];
  const gap = new Set();
  chuoi.doan.forEach((x) => { const k = NHOM_DB[x.cap] || x.cap; if (CAP_DAC_BIET[k]) gap.add(k); });
  khoi.push(ds("III. CẶP SỐ ĐẶC BIỆT", gap.size ? [...gap].map((k) => CAP_DAC_BIET[k]) : ["Không có cặp 68/86, 13/31, 16/61, 36/63, 12/21, 73/84 trong dãy."]));
  const lap = [...chuoi.so.matchAll(/(\d)\1+/g)].map((m) => m[0]);
  const muc = lap.map((l) => `${l}: ${l.length >= 3 ? "số lặp dày (số 'bom'): kéo dài cả mặt tốt lẫn mặt xấu của sao đứng trước, dễ sinh bệnh kéo dài" : "Phục Vị: kéo dài từ trường đứng trước"}${l[0] === "0" ? "; lặp số 0 làm hao nguyên khí" : ""}.`);
  khoi.push(ds("IV. SỐ LẶP (Ch.49)", muc.length ? muc : ["Không có chữ số lặp liền nhau."], "Số lặp không phải lúc nào cũng tốt: quá thì bất cập (Ch.30, 49)."));
  const coPT = PHA_TAI.filter((p) => chuoi.so.includes(p)), coLT = LUA_TIEN.filter((p) => chuoi.so.includes(p));
  const dauTu = /1052|6059|102|609|201|906/.test(chuoi.so);
  const thanTrong = [coPT.length && `Tổ hợp phá tài: ${coPT.join(", ")}.`, coLT.length && `Tổ hợp dễ bị lừa tiền: ${coLT.join(", ")}.`, dauTu && "Tuyệt Mệnh có 0/5 xen giữa: dễ đầu tư thất bại."].filter(Boolean);
  khoi.push(ds("V. TỔ HỢP CẦN THẬN TRỌNG (Ch.24, 64)", thanTrong.length ? thanTrong : ["Không có tổ hợp phá tài, lừa tiền hay đầu tư thất bại điển hình."]));
  khoi.push(khoiToHop(chuoi, "VI. BÍ QUYẾT PHỐI HỢP TỔ HỢP (Ch.62)"));
  return { tieuDe: "CẶP SỐ ĐẶC BIỆT VÀ SỐ LẶP", khoi };
}

/** Số may mắn theo Lạc Thư từ ngày sinh dương lịch (Ch.52). */
export function soMayMan(ns) {
  const chuoiNs = `${String(ns.d).padStart(2, "0")}${String(ns.m).padStart(2, "0")}${ns.y}`;
  const co = new Set(chuoiNs.split("").map(Number));
  const thieu = {};
  for (const duong of LAC_THU_DUONG) {
    const mat = duong.filter((c) => !co.has(c));
    if (mat.length >= 2) mat.forEach((c) => { thieu[c] = (thieu[c] || 0) + 1; });
  }
  const xep = Object.entries(thieu).map(([c, n]) => [Number(c), n]).sort((a, b) => b[1] - a[1] || a[0] - b[0]);
  return { thieu: xep, chon: xep.slice(0, 3).map(([c]) => c) };
}

const DUOI_GOI_Y = ["1419", "6878", "1413", "6768", "4313", "1468", "9413", "8768", "2819", "3919", "7868", "4134"];

function luanP5CaiVan(d, homNay) {
  const chuoi = docChuoi(d.sdt), th = tongHop(chuoi);
  const khoi = [khoiThongTin(d, undefined, homNay), bangChuoi(chuoi, "II. CHUỖI TỪ TRƯỜNG HIỆN TẠI")];
  const mm = soMayMan(d.ngaySinh);
  khoi.push(bang("III. SỐ MAY MẮN THEO LẠC THƯ", ["Chữ số", "Số lần khuyết", "Ngũ hành (Hà Đồ)"],
    mm.thieu.map(([c, n]) => [String(c), String(n), HANH_SO[c]]),
    `Ngày sinh ${d.ngaySinh.d}/${d.ngaySinh.m}/${d.ngaySinh.y} đặt lên Cửu cung Lạc Thư; đường nào khuyết từ 2 số trở lên thì ghi lại. Số may mắn gợi ý: ${mm.chon.join(", ") || "không khuyết rõ"}. Có thể chọn theo hỷ dụng thần, hoặc ba số khuyết có tổng 15 (Ch.52).`));
  const hung = th.coMat.filter((m) => !SAO[m].cat || m === "phuc-vi");
  khoi.push(ds("IV. ĐIỀU CHỈNH TỪ TRƯỜNG (Ch.50, 53)", hung.length ? hung.map((m) => `${tenSao(m)} (${chuoi.doan.filter((x) => x.sao === m).map((x) => x.so).join(", ")}): dùng ${HOA_GIAI[m].vd.join(" / ")} — ${HOA_GIAI[m].y}`) : ["Dãy số không có hung tinh cần hóa giải."],
    "Quy tắc: dùng cát tinh hóa hung tinh, năng lượng cát tinh phải ngang hoặc lớn hơn hung tinh (Ch.32)."));
  const goiY = DUOI_GOI_Y.filter((x) => !(d.gioiTinh === "nu" && /19|91/.test(x)))
    .map((x) => ({ x, diem: x.split("").filter((c) => mm.chon.includes(Number(c))).length }))
    .sort((a, b) => b.diem - a.diem).slice(0, 5)
    .map(({ x }) => `${x}: ${docChuoi(x).doan.map((dc) => tenSao(dc.sao)).join(" → ")}`);
  khoi.push(ds("V. GỢI Ý ĐUÔI SỐ CẢI VẬN", goiY, `Ưu tiên đuôi Diên Niên, Thiên Y, Sinh Khí; không dùng 0 hay hung tinh làm đuôi (Ch.28)${d.gioiTinh === "nu" ? "; nữ tránh 19/91" : ""}. Đuôi chứa số may mắn được xếp trước.`));
  khoi.push(ds("VI. BÍ QUYẾT TỰ ĐIỀU CHỈNH (Ch.53)", [
    "Số chính dùng hằng ngày nặng hơn số phụ; muốn đổi vận, đổi số chính trước.",
    "Có thể dùng thêm dãy số cát (mật khẩu, số tài khoản, số nhà) để bổ khuyết từ trường thiếu.",
    "Thời gian ứng nghiệm thường từ 1 đến 3 năm dùng số; kết hợp tu dưỡng bản thân, 'phúc báo' là gốc (Ch.2).",
  ]));
  return { tieuDe: "ĐIỀU CHỈNH TỪ TRƯỜNG CẢI VẬN", khoi };
}

function luanP5HonNhan(d, homNay) {
  const chuoi = docChuoi(d.sdt), th = tongHop(chuoi);
  const khoi = [khoiThongTin(d, undefined, homNay), bangChuoi(chuoi, "II. CHUỖI TỪ TRƯỜNG")];
  const so = chuoi.so;
  const chinh = chuoi.doan.filter((x) => x.sao === "thien-y");
  const muc = [];
  if (chinh.length) muc.push(`Chính đào hoa: ${chinh.map((x) => x.so + (x.capDo <= 2 ? " (mạnh — dễ gặp người kết hôn)" : " (yếu — rung động nhưng kết hôn chậm)") + (x.an ? ", có 0: tình cảm kín, xa cách" : "")).join("; ")}.`);
  else muc.push("Không có Thiên Y: hôn nhân thiếu điểm tựa (Ch.26).");
  for (let i = 0; i + 1 < chuoi.doan.length; i++) {
    const a = chuoi.doan[i].sao, b = chuoi.doan[i + 1].sao;
    if ((a === "sinh-khi" || a === "thien-y") && b === "thien-y") muc.push(`${chuoi.doan[i].so}${chuoi.doan[i + 1].so.slice(1)}: ${tenSao(a)} + Thiên Y — tượng kết hôn (Ch.28).`);
  }
  const thien = chuoi.doan.filter((x) => ["ngu-quy", "luc-sat"].includes(x.sao));
  if (thien.length) muc.push(`Thiên đào hoa: ${thien.map((x) => x.so + " " + tenSao(x.sao)).join(", ")} — dễ có người thứ ba, tình cảm biến động.`);
  khoi.push(ds("III. MẬT MÃ HÔN NHÂN (Ch.28)", muc));
  const rieng = [];
  if (d.gioiTinh === "nu") {
    for (const nhom of DUOI_NU) {
      const g = nhom.so.filter((x) => so.endsWith(x));
      if (g.length) rieng.push(`Đuôi ${g.join(", ")}: ${nhom.y} (Ch.55).`);
    }
    if (/19|91/.test(so)) rieng.push("Có 19/91: nữ dễ cường thế, kén chọn, khó kết hôn hoặc dễ ly hôn; thay bằng 34/43 hoặc lót Sinh Khí (Ch.26, 54).");
    if (/(19|91|78|87|34|43|26|62)\d?(12|21|69|96|48|84|37|73)/.test(so)) rieng.push("Diên Niên + Tuyệt Mệnh với nữ: vất vả, bỏ ra nhiều nhận lại ít trong hôn nhân (Ch.23).");
    if (!rieng.length) rieng.push("Không gặp số đuôi bất lợi hôn nhân nữ giới điển hình.");
  } else {
    if (th.dem["ngu-quy"] && th.dem["thien-y"]) rieng.push("Nam có Ngũ Quỷ + Thiên Y: dễ kết hôn nhanh nhưng cũng dễ đa tình (Ch.23).");
    if (th.dem["luc-sat"] >= 2) rieng.push("Lục Sát dày: duyên khác giới nhiều, cần giữ ranh giới (Ch.75).");
    if (th.dem["hoa-hai"]) rieng.push("Họa Hại: vợ chồng dễ tranh cãi vì lời nói, nên nói chậm lại (Ch.55).");
    if (!rieng.length) rieng.push("Chưa thấy tổ hợp bất lợi hôn nhân rõ rệt cho nam.");
  }
  khoi.push(ds(`IV. ${d.gioiTinh === "nu" ? "NỮ GIỚI" : "NAM GIỚI"}: TỔ HỢP CẦN LƯU Ý (Ch.54–55, 75)`, rieng));
  const hb = HON_BIEN.filter((h) => so.includes(h));
  if (hb.length) khoi.push(ds("V. HÔN BIẾN ẨN TÀNG", [`${hb.join(", ")}: dùng từ 3 năm trở lên dễ có tình cảm thầm kín; 103, 608 có tính ẩn rất mạnh (Ch.24).`]));
  khoi.push(ds("VI. HƯỚNG ĐIỀU CHỈNH", ["Thêm Sinh Khí + Thiên Y (413, 768) hoặc Thiên Y + Thiên Y (131, 686) để vượng chính duyên.", "Tránh đuôi Lục Sát, Ngũ Quỷ, Họa Hại, Tuyệt Mệnh và 0.", d.gioiTinh === "nu" ? "Nữ ưu tiên Diên Niên cấp 2–3 (78, 87, 34, 43)." : "Nam nên có Diên Niên để giữ trách nhiệm gia đình."]));
  return { tieuDe: "TỪ TRƯỜNG HÔN NHÂN", khoi };
}

const SINH = { Mộc: "Hỏa", Hỏa: "Thổ", Thổ: "Kim", Kim: "Thủy", Thủy: "Mộc" };
const KHAC = { Mộc: "Thổ", Thổ: "Thủy", Thủy: "Hỏa", Hỏa: "Kim", Kim: "Mộc" };
function quanHe(a, b) {
  if (a === b) return "đồng hành, tăng cường";
  if (SINH[a] === b) return `${a} sinh ${b}, thuận dòng`;
  if (SINH[b] === a) return `${b} sinh ${a}, sau nuôi trước`;
  if (KHAC[a] === b) return `${a} khắc ${b}, trước chế sau`;
  return `${b} khắc ${a}, sau chế trước`;
}

function luanP5TuongY(d, homNay) {
  const chuoi = docChuoi(d.sdt);
  const khoi = [khoiThongTin(d, undefined, homNay)];
  khoi.push(bang("II. TƯỢNG Ý TỪNG CHỮ SỐ (Ch.65–70)", ["Vị trí", "Số", "Quẻ", "Hành (Hà Đồ)", "Tượng"],
    chuoi.chuSo.map((c, i) => [String(i + 1), String(c), c === 0 ? "Khôn (0)" : QUE[c].ten, HANH_SO[c], c === 0 ? "ẩn, nhẫn nại, bao dung" : QUE[c].tuong])));
  const dem = { Kim: 0, Mộc: 0, Thủy: 0, Hỏa: 0, Thổ: 0 };
  chuoi.chuSo.forEach((c) => { dem[HANH_SO[c]]++; });
  const thieu = Object.keys(dem).filter((h) => !dem[h]);
  const duong = chuoi.chuSo.filter((c) => c % 2 === 1).length, am = chuoi.chuSo.length - duong;
  khoi.push(bang("III. NGŨ HÀNH VÀ ÂM DƯƠNG (Ch.76–78)", ["Kim", "Mộc", "Thủy", "Hỏa", "Thổ", "Dương : Âm"],
    [[...Object.values(dem).map(String), `${duong} : ${am}`]],
    `${thieu.length ? "Khuyết hành: " + thieu.join(", ") + ". " : "Đủ năm hành. "}${Math.abs(duong - am) >= 3 ? (duong > am ? "Dương quá thịnh: hướng ngoại, nóng vội; " : "Âm quá thịnh: hướng nội, thụ động; ") + (d.gioiTinh ? (d.gioiTinh === "nu" ? "nữ" : "nam") + " cần " + (duong > am ? "thêm số chẵn để hòa." : "thêm số lẻ để hòa.") : "") : "Âm dương tương đối cân bằng."}`));
  const muc = [];
  for (let i = 0; i + 1 < chuoi.doan.length; i++) {
    const a = chuoi.doan[i], b = chuoi.doan[i + 1];
    muc.push(`${tenSao(a.sao)} ${SAO[a.sao].hanh} → ${tenSao(b.sao)} ${SAO[b.sao].hanh}: ${quanHe(SAO[a.sao].hanh, SAO[b.sao].hanh)}.`);
  }
  khoi.push(ds("IV. SINH KHẮC GIỮA CÁC TỪ TRƯỜNG (Ch.77)", muc, "Từ trường trước sinh từ trường sau thì năng lượng thuận chảy; khắc thì có chế ước — hung bị cát khắc là tốt, cát bị hung khắc là tổn."));
  return { tieuDe: "TƯỢNG Ý CHỮ SỐ, NGŨ HÀNH VÀ ÂM DƯƠNG", khoi };
}

// ---------------------------------------------------------------- PHẦN 6

function luanP6KhongNam(d, homNay) {
  const chuoi = docChuoi(d.sdt);
  const khoi = [khoiThongTin(d, undefined, homNay)];
  const co = chuoi.doan.filter((x) => x.an || x.hien);
  khoi.push(bang("II. CÁC ĐOẠN CÓ 0 HOẶC 5", ["Nhóm số", "Từ trường", "Ý nghĩa"],
    co.length ? co.map((x) => [x.so, tenSao(x.sao), [x.an && KHONG_NAM_SAO[x.sao][0], x.hien && KHONG_NAM_SAO[x.sao][5]].filter(Boolean).join(" ")]) : [["—", "—", "Dãy số không có 0/5 xen giữa các từ trường."]],
    "0 thuộc quẻ Khôn: ẩn, bị động, làm yếu. 5 thuộc quẻ Tốn (gió): hiện, chủ động, tăng cường (Ch.81)."));
  const muc = [];
  // 0/5 đứng trước hoặc sau tổ hợp: 'tiểu' từ trường (Ch.82–89).
  chuoi.doan.forEach((x) => {
    const truoc = chuoi.chuSo[x.viTri - 1], sau = chuoi.chuSo[x.cuoi + 1];
    if (truoc === 0 || sau === 0) muc.push(`${truoc === 0 ? "0" : ""}${x.so}${sau === 0 ? "0" : ""}: 0 đứng ${truoc === 0 && sau === 0 ? "hai đầu" : truoc === 0 ? "trước" : "sau"} — "Tiểu ${tenSao(x.sao)}", năng lượng giảm.`);
  });
  const nua = Math.floor(chuoi.so.length / 2);
  const khongDuoi = chuoi.so.slice(nua).split("").filter((c) => c === "0").length, khongGiua = chuoi.so.slice(0, nua).split("").filter((c) => c === "0").length;
  const namDuoi = chuoi.so.slice(nua).split("").filter((c) => c === "5").length, namGiua = chuoi.so.slice(0, nua).split("").filter((c) => c === "5").length;
  if (khongDuoi >= 2) muc.push("Nhiều 0 ở nửa sau: làm gì cũng vất vả, thu về ít.");
  if (khongGiua >= 2) muc.push("Nhiều 0 ở nửa đầu/giữa: dễ phá tài vô cớ.");
  if (namDuoi >= 2) muc.push("Nhiều 5 ở nửa sau: thuận buồm xuôi gió, hay có niềm vui bất ngờ.");
  if (namGiua >= 2) muc.push("Nhiều 5 ở giữa: bận rộn, bôn ba, được chú ý.");
  if (chuoi.so.endsWith("0") || chuoi.so.endsWith("05")) muc.push("Đuôi 0 / 05: tứ đại đều không (Ch.26).");
  if (chuoi.dau05) muc.push(`Mở đầu bằng ${chuoi.dau05}: khởi sự ${chuoi.dau05.includes("0") ? "âm thầm, chậm" : "rõ ràng, chủ động"}.`);
  khoi.push(ds("III. VỊ TRÍ 0 VÀ 5 TRONG DÃY (Ch.81)", muc.length ? muc : ["Không có điểm đặc biệt về vị trí 0/5."]));
  return { tieuDe: "SỐ 0 VÀ 5 TRONG TỪNG TỪ TRƯỜNG", khoi };
}

function luanP6ChuDe(d, homNay) {
  const chuoi = docChuoi(d.sdt), th = tongHop(chuoi);
  const khoi = [khoiThongTin(d, undefined, homNay), bangChuoi(chuoi, "II. CHUỖI TỪ TRƯỜNG")];
  const cap = (a, b) => { const r = []; for (let i = 0; i + 1 < chuoi.doan.length; i++) if ((!a || chuoi.doan[i].sao === a) && chuoi.doan[i + 1].sao === b) r.push([chuoi.doan[i], chuoi.doan[i + 1]]); return r; };
  const ten2 = ([x, y]) => `${x.so}${y.so.slice(1)}`;
  const taiPhu = cap(null, "thien-y").map((p) => `${ten2(p)}: ${tenSao(p[0].sao)} + Thiên Y — ${TO_HOP["thien-y"][p[0].sao]}`);
  const dauTu = [...cap("tuyet-menh", "thien-y"), ...cap("thien-y", "tuyet-menh")].map(([x, y]) => {
    const tm = x.sao === "tuyet-menh" ? x : y, ty = x.sao === "thien-y" ? x : y;
    const lon = (s) => (s.capDo <= 2 ? "Đại" : "Tiểu");
    const kieu = { "Đại-Đại": "lấy lớn kiếm lớn, rủi ro lớn", "Tiểu-Đại": "lấy nhỏ kiếm lớn", "Tiểu-Tiểu": "đầu tư nhỏ, thử sức", "Đại-Tiểu": "lấy lớn kiếm nhỏ, không nên" }[`${lon(tm)}-${lon(ty)}`];
    return `${ten2([x, y])}: ${x.sao === "tuyet-menh" ? "đầu tư thì kiếm được" : "có tiền sẽ đầu tư, chưa chắc có lời"} — ${lon(tm)} Tuyệt Mệnh + ${lon(ty)} Thiên Y: ${kieu}.`;
  });
  const congViec = cap(null, "dien-nien").map((p) => `${ten2(p)}: ${tenSao(p[0].sao)} + Diên Niên — ${TO_HOP["dien-nien"][p[0].sao]}`);
  const hocHanh = /(14|41|67|76|39|93|28|82)\d?(19|91|78|87|34|43|26|62)\d?(14|41|67|76|39|93|28|82)/.test(chuoi.so.replace(/[05]/g, ""));
  const chuDe = [
    ["Tài phú (Thiên Y)", taiPhu], ["Đầu tư (Tuyệt Mệnh)", dauTu], ["Công việc (Diên Niên)", congViec],
    ["Học hành", hocHanh ? ["Có Sinh Khí + Diên Niên + Sinh Khí: vui học, có phương pháp."] : th.dem["thien-y"] + th.dem["luc-sat"] + th.dem["tuyet-menh"] >= 3 ? ["Thiên Y, Lục Sát, Tuyệt Mệnh dày: dễ phân tâm việc học."] : []],
    ["Sức khỏe", [th.dem["dien-nien"] + th.dem["thien-y"] + th.dem["sinh-khi"] >= th.dem["hoa-hai"] + th.dem["luc-sat"] + th.dem["ngu-quy"] + th.dem["tuyet-menh"] ? "Cát tinh chiếm ưu thế: dễ giữ sức khỏe." : "Hung tinh chiếm ưu thế: chú ý nghỉ ngơi, khám định kỳ."]],
  ];
  for (const [t, m] of chuDe) khoi.push(ds(`Mật mã ${t}`, m.length ? m : ["Dãy số chưa có mật mã chủ đề này."]));
  // Chế ước (Ch.91): cát tinh khắc chế hung tinh đứng trước.
  const CHE = { "tuyet-menh": "thien-y", "luc-sat": "dien-nien", "hoa-hai": "sinh-khi", "ngu-quy": "dien-nien" };
  const che = THU_TU_SAO.filter((m) => !SAO[m].cat && th.dem[m]).map((m) => {
    const co = chuoi.doan.some((x, i) => x.sao === m && chuoi.doan.slice(i + 1).some((y) => y.sao === CHE[m]));
    return `${tenSao(m)}: ${co ? "đã có " + tenSao(CHE[m]) + " phía sau chế ước" : "chưa được chế ước — cần " + tenSao(CHE[m]) + " phía sau"}.`;
  });
  khoi.push(ds("Pháp môn tương hỗ chế ước (Ch.91)", che.length ? che : ["Không có hung tinh cần chế ước."]));
  return { tieuDe: "MẬT MÃ TỪ TRƯỜNG THEO CHỦ ĐỀ", khoi };
}

function luanP6TamSo(d, homNay) {
  const chuoi = docChuoi(d.sdt), th = tongHop(chuoi);
  const khoi = [khoiThongTin(d, undefined, homNay)];
  const tuong = [];
  for (let i = 0; i + 1 < chuoi.doan.length; i++) {
    const a = chuoi.doan[i], b = chuoi.doan[i + 1];
    const so = chuoi.so.slice(a.viTri, b.cuoi + 1);
    tuong.push([so, `${tenSao(a.sao)} + ${tenSao(b.sao)}`, TO_HOP[b.sao][a.sao] || "Kéo dài từ trường đứng trước."]);
  }
  khoi.push(bang("II. TAM SỐ THÀNH TƯỢNG (Ch.92)", ["Tam số", "Tổ hợp", "Tượng"], tuong, "Mỗi ba chữ số thật liền nhau (bỏ qua 0/5) thành một tượng: số giữa vừa là kết quả của cặp trước, vừa là nguyên nhân của cặp sau."));
  const buoc = [
    `Bước 1 – Thu thập: số ${d.sdtGoc}${d.gioiTinh ? ", " + (d.gioiTinh === "nu" ? "nữ" : "nam") : ""}${d.ngaySinh ? ", " + tuoi(d.ngaySinh, homNay) + " tuổi" : ""}${d.honNhan ? ", " + HON_NHAN[d.honNhan].toLowerCase() : ""}${d.ngheNghiep ? ", " + d.ngheNghiep : ""}. Thiếu dữ liệu nào thì kết luận phần đó thận trọng hơn.`,
    `Bước 2 – Xem đuôi: kết cục ${th.ketCuc ? tenSao(th.saoKet) : "—"}${chuoi.duoi05 ? ", sau có " + chuoi.duoi05 : ""}.`,
    `Bước 3 – Tìm năng lượng mạnh nhất: ${tenSao(th.manhNhat)}.`,
    `Bước 4 – Điểm xâm nhập: tài vận ${th.dem["thien-y"] ? "có" : "thiếu"} Thiên Y, công việc ${th.dem["dien-nien"] ? "có" : "thiếu"} Diên Niên, quý nhân ${th.dem["sinh-khi"] ? "có" : "thiếu"} Sinh Khí.`,
    `Bước 5 – Đối chiếu thực tế người hỏi rồi mới kết luận: điểm tham khảo ${th.diem}/100 (${xepLoai(th.diem)}).`,
  ];
  khoi.push(ds("III. QUY TRÌNH PHÂN TÍCH SỐ ĐIỆN THOẠI (Ch.93)", buoc));
  khoi.push(ds("IV. ÁN LỆ ĐỐI CHIẾU (Ch.94)", [
    th.dem["ngu-quy"] && th.dem["dien-nien"] ? "Giống án lệ Ngũ Quỷ + Diên Niên: lãnh đạo bằng đầu óc, hay làm khuya — cần giữ tim mạch." : null,
    th.dem["tuyet-menh"] && th.dem["thien-y"] ? "Giống án lệ Tuyệt Mệnh + Thiên Y: kiếm tiền bằng đầu tư, cần kỷ luật vốn." : null,
    th.dem["hoa-hai"] && th.dem["luc-sat"] ? "Giống án lệ Họa Hại + Lục Sát: lòng tốt nhưng nói thẳng, hay hối hận." : null,
    th.dem["luc-sat"] && th.dem["phuc-vi"] ? "Giống án lệ Lục Sát + Phục Vị: 'sợ khó', do dự, ngại thay đổi." : null,
  ].filter(Boolean).concat(["Án lệ chỉ để đối chiếu; mỗi người còn tùy mệnh, tuổi và hoàn cảnh (Ch.95)."])));
  return { tieuDe: "TAM SỐ THÀNH TƯỢNG VÀ QUY TRÌNH ÁN LỆ", khoi };
}

// ---------------------------------------------------------------- PHỤ LỤC

/** Mệnh quái Tam nguyên theo năm sinh (đổi năm ở Lập xuân ~4/2): nam 5 → Khôn 2, nữ 5 → Cấn 8. */
export function menhQuai(ns, gioiTinh) {
  const y = ns.m < 2 || (ns.m === 2 && ns.d < 4) ? ns.y - 1 : ns.y;
  const yy = y % 100;
  let k = gioiTinh === "nu" ? (y < 2000 ? (yy - 4) % 9 : (yy + 6) % 9) : (y < 2000 ? (100 - yy) % 9 : (99 - yy) % 9);
  k = (k + 9) % 9 || 9;
  if (k === 5) k = gioiTinh === "nu" ? 8 : 2;
  return { so: k, nam: y };
}

const VAN = [[1864, 1], [1884, 2], [1904, 3], [1924, 4], [1944, 5], [1964, 6], [1984, 7], [2004, 8], [2024, 9]];
const vanCua = (y) => { let v = VAN[0]; for (const x of VAN) if (y >= x[0]) v = x; return v[1]; };

function luanPhuLuc(d, homNay) {
  const khoi = [khoiThongTin(d, undefined, homNay), khoiTuTru(d)];
  const mq = menhQuai(d.ngaySinh, d.gioiTinh);
  const q = QUE[mq.so];
  const dong = mq.so === 1 || mq.so === 3 || mq.so === 4 || mq.so === 9;
  khoi.push(ds("III. TAM NGUYÊN MỆNH QUÁI (Phụ lục)", [
    `Năm tính mệnh: ${mq.nam}. Mệnh quái: ${q.ten} ${mq.so} — hành ${q.hanh}, ${dong ? "Đông tứ mệnh" : "Tây tứ mệnh"}.`,
    `Cửu tinh bản mệnh: ${CUU_TINH[mq.so]}`,
    `Sinh vào vận ${vanCua(mq.nam)}; hiện nay là vận ${vanCua(homNay.getUTCFullYear())} (${CUU_TINH[vanCua(homNay.getUTCFullYear())].split(" — ")[0]} đương lệnh).`,
  ]));
  const huong = [1, 2, 3, 4, 6, 7, 8, 9].filter((h) => h !== mq.so).map((h) => {
    const m = CAP_SO[`${mq.so}${h}`][0];
    return [QUE[h].huong, tenSao(m), SAO[m].cat ? "nên dùng" : "nên tránh"];
  });
  huong.unshift([q.huong, "Phục Vị", "ổn định"]);
  khoi.push(bang("IV. TÁM HƯỚNG THEO MỆNH QUÁI", ["Hướng", "Từ trường", "Gợi ý"], huong, "Cặp (mệnh quái, quẻ của hướng) tra đúng bảng tám từ trường như cặp số — vì vậy Bát Cực Linh Số và Bát trạch dùng chung một gốc Lạc Thư."));
  if (d.doiPhuong) {
    const mq2 = menhQuai(d.doiPhuong.ngaySinh, d.doiPhuong.gioiTinh);
    const sao = mq.so === mq2.so ? "phuc-vi" : CAP_SO[`${mq.so}${mq2.so}`][0];
    khoi.push(ds("V. HÔN PHỐI", [
      `${d.hoTen || "Người hỏi"}: ${q.ten} ${mq.so}; ${d.doiPhuong.hoTen || "người kia"}: ${QUE[mq2.so].ten} ${mq2.so}.`,
      `Hai mệnh quái gặp nhau thành ${tenSao(sao)}: ${SAO[sao].cat ? "hợp — " : "cần dung hòa — "}${SAO[sao].honNhan}`,
      SAO[sao].cat ? "Cùng nhóm Đông/Tây tứ mệnh thì dễ thuận nhà, thuận hướng." : `Hóa giải: ${SAO[sao].hoaGiai}`,
    ]));
  } else khoi.push(ds("V. HÔN PHỐI", ["Nhập ngày sinh và giới tính của người kia để xem hôn phối."]));
  khoi.push(ds("VI. CHỌN VÍ TIỀN VÀ VẬT DỤNG (Phụ lục)", [`Màu hợp hành ${q.hanh}: ${{ Thủy: "đen, xanh dương; ánh kim", Mộc: "xanh lá; đen", Hỏa: "đỏ, hồng, tím; xanh lá", Thổ: "vàng, nâu; đỏ", Kim: "trắng, bạc, vàng ánh kim; vàng đất" }[q.hanh]}.`, "Trong ví có thể để một dãy số cát (Thiên Y + Diên Niên) làm mật mã giữ tài."]));
  return { tieuDe: "TAM NGUYÊN MỆNH, CỬU TINH VÀ HÔN PHỐI", khoi: khoi.filter(Boolean) };
}

// ---------------------------------------------------------------- điểm vào

const BO_MAY = {
  "p4-luan-so": luanP4, "p5-tu-truong": luanP5TuTruong, "p5-cap-so": luanP5CapSo, "p5-cai-van": luanP5CaiVan,
  "p5-hon-nhan": luanP5HonNhan, "p5-tuong-y": luanP5TuongY, "p6-khong-nam": luanP6KhongNam, "p6-chu-de": luanP6ChuDe,
  "p6-tam-so": luanP6TamSo, "pl-menh-quai": luanPhuLuc,
};

/** Luận một chuyên đề. Trả { tieuDe, chuyenDe, phan, ngay, khoi[] }. Ném LoiDuLieu nếu dữ liệu sai. */
export function luan(maChuyenDe, input, homNay = new Date()) {
  const cd = CHUYEN_DE[maChuyenDe];
  if (!cd) throw new LoiDuLieu("Chuyên đề không tồn tại.");
  const d = chuanHoa(input, cd.can, homNay);
  const kq = BO_MAY[maChuyenDe](d, homNay);
  return {
    ...kq, chuyenDe: maChuyenDe, tenChuyenDe: cd.ten, phan: cd.phan,
    ngay: { d: homNay.getUTCDate(), m: homNay.getUTCMonth() + 1, y: homNay.getUTCFullYear() },
    luuY: "Nội dung thuộc lĩnh vực văn hóa – huyền học truyền thống, dùng để tham khảo; không thay thế tư vấn y tế, pháp lý hay tài chính.",
  };
}
