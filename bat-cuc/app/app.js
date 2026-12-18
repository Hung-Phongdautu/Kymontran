// © 2026 Vocai — Giải mã vận mệnh. Giao diện điện thoại: chọn chuyên đề, nhập dữ liệu, xem bài giải mã,
// đăng nhập, mua VIP và thanh toán theo quẻ bằng mã QR SePay (tự nhận diện khi tiền về).
(function () {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const KHOA_TOKEN = "bcls.token";
  const KHOA_FORM = "bcls.form";
  const PHAN = { 4: "Phần 4 · Giải mã vận mệnh", 5: "Phần 5 · Giải mã chuyên sâu (VIP)", 6: "Phần 6 · Giải mã bí truyền (VIP, theo quẻ)", 7: "Phụ lục · Mệnh quái & hôn phối (VIP, theo quẻ)" };
  const st = { token: localStorage.getItem(KHOA_TOKEN) || "", toi: null, ch: null, chon: "p4-luan-so", cho: null, bai: null, hoi: null, dem: null };
  const tien = (n) => Number(n).toLocaleString("vi-VN");

  // ------------------------------------------------------------ gọi API

  async function api(duong, { method = "GET", body } = {}) {
    const h = {};
    if (body !== undefined) h["content-type"] = "application/json";
    if (st.token) h.authorization = "Bearer " + st.token;
    let res;
    try {
      res = await fetch("api/" + duong, { method, headers: h, body: body === undefined ? undefined : JSON.stringify(body) });
    } catch {
      return { status: 0, data: { loi: "Không kết nối được máy chủ. Kiểm tra mạng rồi thử lại." } };
    }
    let data = {};
    try { data = await res.json(); } catch { data = { loi: "Máy chủ trả về dữ liệu không đọc được." }; }
    if (res.status === 401 && st.token && duong !== "dang-nhap") datToken("");
    if (data.toi) datToi(data.toi);
    return { status: res.status, data };
  }

  function datToken(t) {
    st.token = t;
    if (t) localStorage.setItem(KHOA_TOKEN, t); else { localStorage.removeItem(KHOA_TOKEN); st.toi = null; veTaiKhoan(); veDanhMuc(); }
  }
  function datToi(t) { st.toi = t; veTaiKhoan(); veDanhMuc(); }

  function bao(chu, ms = 2600) {
    const el = $("thongBao");
    el.textContent = chu; el.hidden = false;
    clearTimeout(bao.t); bao.t = setTimeout(() => { el.hidden = true; }, ms);
  }

  function tao(the, lop, chu) {
    const el = document.createElement(the);
    if (lop) el.className = lop;
    if (chu != null) el.textContent = chu;
    return el;
  }

  // ------------------------------------------------------------ thanh tài khoản

  function veTaiKhoan() {
    const o = $("taiKhoan");
    o.replaceChildren();
    if (!st.toi) {
      const n = tao("button", "nut nho", "Đăng nhập");
      n.type = "button"; n.onclick = () => moDangNhap(false);
      o.append(n);
      return;
    }
    const t = st.toi;
    o.append(tao("span", "huy-hieu", t.ten || t.taiKhoan));
    if (t.vip) o.append(tao("span", "huy-hieu vip", "VIP đến " + new Date(t.vipDen).toLocaleDateString("vi-VN")));
    else {
      const n = tao("button", "nut nho", "Mua VIP");
      n.type = "button"; n.onclick = () => moVip("");
      o.append(n);
    }
    if (t.luotQue > 0) o.append(tao("span", "huy-hieu", t.luotQue + " quẻ"));
    const x = tao("button", "lien-ket", "Thoát");
    x.type = "button";
    x.onclick = async () => { await api("dang-xuat", { method: "POST" }); datToken(""); bao("Đã đăng xuất."); };
    o.append(x);
  }

  // ------------------------------------------------------------ danh mục chuyên đề

  function nhanGoi(c) {
    const t = st.toi, g = st.ch ? tien(st.ch.giaQue) : "50.000";
    if (c.phan === 4) {
      if (t && t.vip && t.vipGomP4) return ["vip", "VIP · không giới hạn"];
      if (!t || t.mienPhiP4) return ["free", "1 lượt miễn phí"];
      return ["que", g + " / quẻ"];
    }
    if (c.phan === 5) return ["vip", t && t.vip ? "VIP · đã mở" : "Cần gói VIP"];
    return ["que", "VIP · " + g + " / quẻ"];
  }

  function veDanhMuc() {
    if (!st.ch) return;
    const o = $("danhMuc");
    o.replaceChildren();
    let phan = 0;
    for (const c of st.ch.chuyenDe) {
      if (c.phan !== phan) { phan = c.phan; o.append(tao("p", "nhom-phan", PHAN[phan] || "Phần " + phan)); }
      const l = tao("label", "muc");
      const r = document.createElement("input");
      r.type = "radio"; r.name = "chuyenDe"; r.value = c.ma; r.checked = c.ma === st.chon;
      r.onchange = () => { st.chon = c.ma; veGiaiThich(); };
      const chu = tao("div");
      chu.append(tao("div", "ten", c.ten), tao("div", "phu", c.chuong));
      const [lop, nhan] = nhanGoi(c);
      l.append(r, chu, tao("span", "nhan " + lop, nhan));
      o.append(l);
    }
    veGiaiThich();
  }

  function veGiaiThich() {
    const c = st.ch && st.ch.chuyenDe.find((x) => x.ma === st.chon);
    if (!c) return;
    const g = tien(st.ch.giaQue);
    const can = (c.can || []).map((k) => ({ sdt: "số điện thoại", ngaySinh: "ngày sinh", gioiTinh: "giới tính" }[k] || k)).join(", ");
    const goi = {
      4: `Mỗi tài khoản được 1 lượt hỏi miễn phí; từ lượt thứ 2 thanh toán ${g}đ / quẻ qua mã QR.`,
      5: "Phần 5 chỉ dành cho thành viên VIP.",
      6: `Dành cho thành viên VIP, mỗi lượt hỏi thanh toán ${g}đ / quẻ qua mã QR.`,
      7: `Dành cho thành viên VIP, mỗi lượt hỏi thanh toán ${g}đ / quẻ qua mã QR.`,
    }[c.phan];
    $("giaiThichGoi").textContent = `${goi} Cần nhập: ${can}.`;
  }

  // ------------------------------------------------------------ biểu mẫu

  function docForm() {
    const f = $("form"), v = (n) => (f.elements[n].value || "").trim();
    const d = {
      hoTen: v("hoTen"), ngaySinh: v("ngaySinh"), gioSinh: v("gioSinh"), gioiTinh: v("gioiTinh"), honNhan: v("honNhan"),
      ngheNghiep: v("ngheNghiep"), sdt: v("sdt"), mucDichSdt: v("mucDichSdt"), cachDoiSdt: v("cachDoiSdt"),
      cccd: v("cccd"), cachDoiCccd: v("cachDoiCccd"), bienSo: v("bienSo"),
      mucTieu: [...f.querySelectorAll('input[name="mucTieu"]:checked')].map((x) => x.value),
    };
    if (v("dpNgaySinh") && v("dpGioiTinh")) d.doiPhuong = { hoTen: v("dpHoTen"), ngaySinh: v("dpNgaySinh"), gioiTinh: v("dpGioiTinh") };
    return d;
  }

  function luuForm() {
    const f = $("form"), o = {};
    for (const el of f.elements) {
      if (!el.name) continue;
      if (el.type === "checkbox") { (o[el.name] = o[el.name] || []); if (el.checked) o[el.name].push(el.value); } else o[el.name] = el.value;
    }
    sessionStorage.setItem(KHOA_FORM, JSON.stringify(o));
  }

  function napForm() {
    let o;
    try { o = JSON.parse(sessionStorage.getItem(KHOA_FORM) || "null"); } catch { o = null; }
    if (!o) return;
    for (const el of $("form").elements) {
      if (!el.name || !(el.name in o)) continue;
      if (el.type === "checkbox") el.checked = o[el.name].includes(el.value); else el.value = o[el.name];
    }
  }

  function loiForm(chu) {
    const el = $("loiForm");
    el.textContent = chu || ""; el.hidden = !chu;
    if (chu) el.scrollIntoView({ block: "center", behavior: "smooth" });
  }

  async function luanGiai() {
    loiForm("");
    const c = st.ch && st.ch.chuyenDe.find((x) => x.ma === st.chon);
    if (!c) return;
    const d = docForm();
    const thieu = (c.can || []).find((k) => !d[k]);
    if (thieu) return loiForm("Chuyên đề này cần " + ({ sdt: "số điện thoại", ngaySinh: "ngày sinh", gioiTinh: "giới tính" }[thieu] || thieu) + ".");
    st.cho = luanGiai;
    if (!st.token) return moDangNhap(false, "Đăng nhập để nhận bài giải mã. Tài khoản mới có 1 lượt Giải mã vận mệnh miễn phí.");
    const nut = $("nutLuan");
    nut.disabled = true; nut.textContent = "Đang giải mã…";
    const r = await api("luan", { method: "POST", body: { chuyenDe: c.ma, duLieu: d } });
    nut.disabled = false; nut.textContent = "Giải mã vận mệnh";
    if (r.status === 200) {
      st.cho = null;
      veBai(r.data.bai);
      if (r.data.cachTinh === "mien-phi") bao("Bạn đã dùng lượt hỏi miễn phí của tài khoản.", 3500);
      else if (r.data.cachTinh === "que") bao("Đã dùng 1 quẻ đã thanh toán.");
      return;
    }
    if (r.status === 401) return moDangNhap(false, r.data.loi);
    if (r.status === 402 && r.data.can === "que") return taoDon("que", r.data.loi, !!r.data.vuotGioiHan);
    if (r.status === 402 && r.data.can === "vip") return moVip(r.data.loi);
    st.cho = null;
    loiForm(r.data.loi || "Không giải mã được, vui lòng thử lại.");
  }

  // ------------------------------------------------------------ bài giải mã

  function veBai(bai) {
    st.bai = bai;
    const g = $("giay");
    g.replaceChildren();
    const dau = tao("div", "dau-giay");
    const trai = tao("div"); trai.append(tao("b", null, "GIẢI MÃ VẬN MỆNH"), tao("div", "nhan-vocai", "Vocai"));
    const phai = tao("div", "phai");
    phai.append(tao("div", null, "Hồ sơ giải mã cá nhân"), tao("div", null, "Phương pháp Bát Cực Linh Số · vocai.dev"));
    dau.append(trai, phai);
    g.append(dau, tao("p", "ngay", `Ngày ${bai.ngay.d} tháng ${bai.ngay.m} năm ${bai.ngay.y}`));
    g.append(tao("h1", null, bai.tieuDe), tao("p", "phu-de", `Phương pháp Bát Cực Linh Số (Số Tự Năng Lượng Học) · ${bai.tenChuyenDe}`));
    for (const k of bai.khoi) {
      if (k.tieuDe) g.append(tao("h2", null, k.tieuDe));
      if (k.bang) {
        const cuon = tao("div", "bang-cuon"), t = document.createElement("table");
        if (k.bang.cot) {
          const tr = document.createElement("tr");
          k.bang.cot.forEach((x) => tr.append(tao("th", null, x)));
          t.append(tr);
        }
        for (const dong of k.bang.dong) {
          const tr = document.createElement("tr");
          dong.forEach((x, i) => tr.append(tao(!k.bang.cot && i === 0 ? "th" : "td", null, x)));
          t.append(tr);
        }
        cuon.append(t); g.append(cuon);
      }
      (k.doan || []).forEach((x) => g.append(tao("p", null, x)));
      if (k.danhSach && k.danhSach.length) {
        const ul = document.createElement("ul");
        k.danhSach.forEach((x) => ul.append(tao("li", null, x)));
        g.append(ul);
      }
    }
    g.append(tao("p", "cuoi", bai.luuY));
    $("ketQua").hidden = false;
    $("ketQua").scrollIntoView({ behavior: "smooth" });
  }

  function vanBan(bai) {
    const ra = ["GIẢI MÃ VẬN MỆNH — Vocai | Hồ sơ giải mã cá nhân | Phương pháp Bát Cực Linh Số",
      `Ngày ${bai.ngay.d}/${bai.ngay.m}/${bai.ngay.y}`, "", bai.tieuDe.toUpperCase(), bai.tenChuyenDe, ""];
    for (const k of bai.khoi) {
      if (k.tieuDe) ra.push(k.tieuDe);
      if (k.bang) { if (k.bang.cot) ra.push(k.bang.cot.join(" | ")); k.bang.dong.forEach((d) => ra.push(d.join(" | "))); }
      (k.doan || []).forEach((x) => ra.push(x));
      (k.danhSach || []).forEach((x) => ra.push("• " + x));
      ra.push("");
    }
    ra.push(bai.luuY);
    return ra.join("\n");
  }

  async function chep(chu) {
    try { await navigator.clipboard.writeText(chu); return true; } catch {
      const t = tao("textarea"); t.value = chu; document.body.append(t); t.select();
      const ok = document.execCommand("copy"); t.remove(); return ok;
    }
  }

  // ------------------------------------------------------------ đăng nhập / đăng ký

  let cheDangKy = false;
  function moDangNhap(dangKy, lyDo) {
    cheDangKy = dangKy;
    $("tieuDeDn").textContent = dangKy ? "Đăng ký tài khoản" : "Đăng nhập";
    $("nutDn").textContent = dangKy ? "Đăng ký" : "Đăng nhập";
    $("oTen").hidden = !dangKy;
    $("hoiChe").textContent = dangKy ? "Đã có tài khoản?" : "Chưa có tài khoản?";
    $("nutDoiChe").textContent = dangKy ? "Đăng nhập" : "Đăng ký";
    $("formDn").elements.matKhau.autocomplete = dangKy ? "new-password" : "current-password";
    const l = $("loiDn"); l.hidden = !lyDo; l.textContent = lyDo || "";
    l.className = lyDo ? "ghi-chu" : "loi";
    if (!$("hopDangNhap").open) $("hopDangNhap").showModal();
  }

  async function guiDangNhap(e) {
    e.preventDefault();
    const f = $("formDn"), l = $("loiDn");
    const body = { taiKhoan: f.elements.taiKhoan.value, matKhau: f.elements.matKhau.value, ten: f.elements.ten.value };
    $("nutDn").disabled = true;
    const r = await api(cheDangKy ? "dang-ky" : "dang-nhap", { method: "POST", body });
    $("nutDn").disabled = false;
    if (r.status !== 200) { l.className = "loi"; l.textContent = r.data.loi || "Không thực hiện được."; l.hidden = false; return; }
    datToken(r.data.token);
    f.reset();
    $("hopDangNhap").close();
    bao(cheDangKy ? "Đăng ký thành công. Bạn có 1 lượt Giải mã vận mệnh miễn phí." : "Đăng nhập thành công.");
    if (st.cho) { const tiep = st.cho; tiep(); }
  }

  // ------------------------------------------------------------ VIP

  function moVip(lyDo) {
    if (!st.token) { st.cho = st.cho || (() => moVip(lyDo)); return moDangNhap(false, "Đăng nhập để mua gói VIP."); }
    const ch = st.ch;
    $("lyDoVip").textContent = lyDo || "";
    $("giaVip").textContent = tien(ch.giaVip) + "đ";
    $("hanVip").textContent = `cho ${ch.vipNgay} ngày sử dụng`;
    $("vipP4").hidden = !ch.vipGomP4;
    document.querySelectorAll(".giaQue").forEach((x) => { x.textContent = tien(ch.giaQue) + "đ"; });
    $("loiVip").hidden = true;
    $("hopVip").showModal();
  }

  // ------------------------------------------------------------ thanh toán QR SePay

  async function taoDon(loai, lyDo, vuot) {
    const r = await api("don", { method: "POST", body: { loai } });
    if (r.status !== 200) {
      if (loai === "vip") { $("loiVip").textContent = r.data.loi; $("loiVip").hidden = false; } else loiForm(r.data.loi);
      return;
    }
    if ($("hopVip").open) $("hopVip").close();
    const d = r.data;
    $("nhanVuot").hidden = !vuot;
    $("tieuDeQr").textContent = loai === "vip" ? "Thanh toán gói VIP" : vuot ? "Bạn đã dùng hết lượt miễn phí" : "Thanh toán theo quẻ";
    $("lyDoQr").textContent = lyDo || (loai === "vip" ? `Gói VIP ${st.ch.vipNgay} ngày.` : "");
    $("anhQr").src = d.qr;
    $("giaDuoiQr").textContent = loai === "vip" ? `${tien(d.soTien)} / ${st.ch.vipNgay} ngày` : `${tien(d.soTien)} / quẻ`;
    $("ckNh").textContent = d.nganHang;
    $("ckStk").textContent = d.soTk;
    $("ckTen").textContent = d.tenTk || "—";
    $("ckTien").textContent = tien(d.soTien) + "đ";
    $("ckNd").textContent = d.noiDung;
    $("trangThaiQr").textContent = "Đang chờ thanh toán… hệ thống tự nhận diện khi tiền về.";
    $("qrCho").hidden = false; $("qrXong").hidden = true;
    if (!$("hopQr").open) $("hopQr").showModal();
    theoDoi(d);
  }

  function dungTheoDoi() { clearTimeout(st.hoi); clearInterval(st.dem); st.hoi = st.dem = null; }

  function theoDoi(d) {
    dungTheoDoi();
    const dem = () => {
      const con = Math.max(0, d.hetHan - Date.now());
      $("demNguoc").textContent = `${String(Math.floor(con / 60000)).padStart(2, "0")}:${String(Math.floor(con / 1000) % 60).padStart(2, "0")}`;
    };
    dem(); st.dem = setInterval(dem, 1000);
    const hoi = async () => {
      if (!$("hopQr").open) return;
      const r = await api("don/" + d.ma);
      if (r.status === 200 && r.data.trangThai === "da-tt") return xong(d);
      if (Date.now() > d.hetHan + 5 * 60000) {
        $("trangThaiQr").textContent = "Mã đã hết hạn. Nếu bạn đã chuyển khoản, quẻ sẽ được cộng khi tiền về; đóng và thử lại.";
        return;
      }
      st.hoi = setTimeout(hoi, 3000);
    };
    st.hoi = setTimeout(hoi, 3000);
  }

  function xong(d) {
    dungTheoDoi();
    $("qrCho").hidden = true; $("qrXong").hidden = false;
    $("xongMoTa").textContent = d.loai === "vip"
      ? "Gói VIP đã được kích hoạt. Đang mở nội dung cho bạn…"
      : "Đã nhận " + tien(d.soTien) + "đ. Đang tiếp tục giải mã…";
    setTimeout(() => {
      if ($("hopQr").open) $("hopQr").close();
      if (st.cho) { const tiep = st.cho; tiep(); }
    }, 1800);
  }

  // ------------------------------------------------------------ khởi động

  async function batDau() {
    napForm();
    $("form").addEventListener("input", luuForm);
    $("form").addEventListener("submit", (e) => { e.preventDefault(); luanGiai(); });
    $("nutXoa").onclick = () => {
      $("form").reset(); sessionStorage.removeItem(KHOA_FORM); loiForm(""); $("ketQua").hidden = true; st.bai = null;
    };
    $("nutPdf").onclick = () => { bao("Chọn máy in “Lưu thành PDF” (Save as PDF) để xuất file.", 3500); setTimeout(() => window.print(), 300); };
    $("nutIn").onclick = () => window.print();
    $("nutChep").onclick = async () => { if (st.bai) bao((await chep(vanBan(st.bai))) ? "Đã sao chép bài giải mã." : "Không sao chép được."); };
    $("formDn").addEventListener("submit", guiDangNhap);
    $("nutDoiChe").onclick = () => moDangNhap(!cheDangKy);
    $("nutMuaVip").onclick = () => taoDon("vip", "", false);
    $("hopQr").addEventListener("close", dungTheoDoi);
    $("hopDangNhap").addEventListener("close", () => { if (!st.token) st.cho = null; });
    document.querySelectorAll(".chep").forEach((b) => {
      b.onclick = async () => { if (await chep($(b.dataset.chep).textContent)) bao("Đã chép."); };
    });
    document.addEventListener("visibilitychange", () => { if (!document.hidden && st.token) api("toi"); });

    const ch = await api("cau-hinh");
    if (ch.status !== 200) { loiForm(ch.data.loi); return; }
    st.ch = ch.data;
    veTaiKhoan(); veDanhMuc();
    if (st.token) await api("toi");
  }

  batDau();
})();
