// © 2026 Vocai — Giải mã vận mệnh. Giao diện điện thoại (PWA): Trang chủ, Giải mã, Hồ sơ, Tài khoản.
// Lớp giao diện bọc quanh API có sẵn (api/cau-hinh, dang-ky, dang-nhap, dang-xuat, toi, luan, don, don/:ma);
// thuật toán giải mã và quy tắc lượt hỏi nằm ở máy chủ, tệp này không đổi chúng.
(function () {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const KHOA_TOKEN = "bcls.token";
  const KHOA_FORM = "bcls.form";
  const KHOA_THEME = "gmvm.theme";
  const MAN = ["trang-chu", "giai-ma", "ho-so", "tai-khoan"];
  const PHAN = {
    4: { ten: "Giải mã vận mệnh", ngan: "Phần 4", mo: "Luận điểm chính: số điện thoại, căn cước, biển số, tứ trụ và chỉ số vận." },
    5: { ten: "Giải mã chuyên sâu", ngan: "Phần 5", mo: "Từng từ trường, cặp số đặc biệt, cải vận và số may mắn, hôn nhân, tượng ý chữ số." },
    6: { ten: "Giải mã bí truyền", ngan: "Phần 6", mo: "Số 0 và 5, mật mã theo chủ đề, tam số thành tượng và quy trình án lệ." },
    7: { ten: "Mệnh quái và hôn phối", ngan: "Phụ lục", mo: "Tam nguyên mệnh, Cửu tinh và hợp hôn theo năm sinh hai người." },
  };
  const SAO = [
    { ten: "Thiên Y", cap: "13 · 68 · 49", cat: true }, { ten: "Sinh Khí", cap: "14 · 67 · 39", cat: true },
    { ten: "Diên Niên", cap: "19 · 78 · 34", cat: true }, { ten: "Phục Vị", cap: "11 · 66 · 99", cat: true },
    { ten: "Tuyệt Mệnh", cap: "12 · 69 · 48", cat: false }, { ten: "Ngũ Quỷ", cap: "18 · 79 · 36", cat: false },
    { ten: "Lục Sát", cap: "16 · 74 · 38", cat: false }, { ten: "Họa Hại", cap: "17 · 89 · 46", cat: false },
  ];
  const CAN_TEN = { sdt: "số điện thoại", ngaySinh: "ngày sinh", gioiTinh: "giới tính" };
  const st = {
    token: doc(localStorage, KHOA_TOKEN) || "", toi: null, ch: null, chon: "p4-luan-so", phanXem: 4,
    cho: null, bai: null, hoi: null, dem: null, man: "trang-chu",
  };
  const tien = (n) => Number(n).toLocaleString("vi-VN");

  function doc(kho, k) { try { return kho.getItem(k); } catch { return null; } }
  function ghi(kho, k, v) { try { if (v == null) kho.removeItem(k); else kho.setItem(k, v); } catch { /* bộ nhớ trình duyệt bị chặn */ } }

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
    ghi(localStorage, KHOA_TOKEN, t || null);
    if (!t) { st.toi = null; veMoiNoi(); }
  }
  function datToi(t) { st.toi = t; veMoiNoi(); }
  function veMoiNoi() { veTaiKhoan(); veDanhMuc(); veBento(); veHeroTrangThai(); }

  function bao(chu, loai = "success", ms = 2800) {
    const el = $("thongBao");
    el.className = "alert alert-" + loai;
    el.textContent = chu; el.hidden = false;
    clearTimeout(bao.t); bao.t = setTimeout(() => { el.hidden = true; }, ms);
  }

  function tao(the, lop, chu) {
    const el = document.createElement(the);
    if (lop) el.className = lop;
    if (chu != null) el.textContent = chu;
    return el;
  }
  function icon(ma, lop = "ico") {
    const s = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    s.setAttribute("class", lop); s.setAttribute("aria-hidden", "true");
    const u = document.createElementNS("http://www.w3.org/2000/svg", "use");
    u.setAttribute("href", "#" + ma); s.append(u);
    return s;
  }

  // ------------------------------------------------------------ điều hướng và theme

  function denMan(ten, cuon = true) {
    if (!MAN.includes(ten)) ten = "trang-chu";
    st.man = ten;
    document.querySelectorAll(".man").forEach((m) => { m.hidden = m.dataset.man !== ten; });
    document.querySelectorAll(".day a").forEach((a) => {
      const dung = a.dataset.den === ten;
      a.classList.toggle("dock-active", dung);
      if (dung) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current");
    });
    if (ten === "ho-so") $("chamHoSo").hidden = true;
    if (cuon) window.scrollTo(0, 0);
  }
  function moMan(ten) {
    if (location.hash === "#" + ten) denMan(ten); else location.hash = ten;
  }

  function datTheme(t, luu) {
    document.documentElement.setAttribute("data-theme", t);
    $("chuyenTheme").checked = t === "vanmenh-sang";
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", t === "vanmenh-sang" ? "#f7fbf9" : "#0c2019");
    if (luu) ghi(localStorage, KHOA_THEME, t);
  }

  // ------------------------------------------------------------ trang chủ

  function veVongSao() {
    const svg = $("vongSao");
    const ns = "http://www.w3.org/2000/svg";
    const el = (ten, thuocTinh, chu) => {
      const e = document.createElementNS(ns, ten);
      for (const [k, v] of Object.entries(thuocTinh)) e.setAttribute(k, v);
      if (chu != null) e.textContent = chu;
      return e;
    };
    svg.replaceChildren();
    const quay = el("g", { class: "quay" });
    quay.append(el("circle", { class: "vanh", cx: 200, cy: 200, r: 150, "stroke-width": 1.5 }));
    quay.append(el("circle", { class: "vanh", cx: 200, cy: 200, r: 96, "stroke-width": 1 }));
    for (let i = 0; i < 8; i++) {
      const g = (i * 45 - 90) * Math.PI / 180;
      quay.append(el("line", { class: "tia", x1: 200 + 60 * Math.cos(g), y1: 200 + 60 * Math.sin(g), x2: 200 + 150 * Math.cos(g), y2: 200 + 150 * Math.sin(g) }));
    }
    svg.append(quay);
    SAO.forEach((s, i) => {
      const g = (i * 45 - 90) * Math.PI / 180;
      const x = 200 + 150 * Math.cos(g), y = 200 + 150 * Math.sin(g);
      svg.append(el("circle", { class: "sao-nen " + (s.cat ? "sao-cat" : "sao-hung"), cx: x, cy: y, r: 40 }));
      svg.append(el("text", { class: "ten-sao", x, y: y - 2 }, s.ten));
      svg.append(el("text", { class: "cap-sao", x, y: y + 15 }, s.cap));
    });
    svg.append(el("circle", { class: "tam", cx: 200, cy: 200, r: 52 }));
    svg.append(el("text", { class: "tam-chu", x: 200, y: 196 }, "BÁT CỰC"));
    svg.append(el("text", { class: "tam-chu", x: 200, y: 214 }, "LINH SỐ"));
  }

  function nhanGoi(phan) {
    const t = st.toi, g = st.ch ? tien(st.ch.giaQue) : "50.000";
    if (phan === 4) {
      if (t && t.vip && t.vipGomP4) return ["badge-warning", "VIP · không giới hạn"];
      if (!t || t.mienPhiP4) return ["badge-success", "1 lượt miễn phí"];
      return ["badge-accent", g + " / quẻ"];
    }
    if (phan === 5) return t && t.vip ? ["badge-warning", "VIP · đã mở"] : ["badge-warning badge-soft", "Cần gói VIP"];
    return ["badge-accent badge-soft", "VIP · " + g + " / quẻ"];
  }

  function veBento() {
    if (!st.ch) return;
    const o = $("bento");
    o.replaceChildren();
    for (const phan of [4, 5, 6, 7]) {
      const ds = st.ch.chuyenDe.filter((c) => c.phan === phan);
      if (!ds.length) continue;
      const a = tao("a", "o-bento" + (phan === 4 ? " o-lon" : ""));
      a.href = "#giai-ma";
      a.addEventListener("click", () => { st.phanXem = phan; st.chon = ds[0].ma; veDanhMuc(); });
      const dau = tao("div", "dau-o");
      dau.append(tao("span", "so-phan", PHAN[phan].ngan));
      const [lop, nhan] = nhanGoi(phan);
      const b = tao("span", "badge badge-sm " + lop);
      if (phan !== 4 && !(st.toi && st.toi.vip)) b.append(icon("i-lock"));
      b.append(document.createTextNode(nhan));
      dau.append(b);
      a.append(dau, tao("h3", null, PHAN[phan].ten), tao("p", null, PHAN[phan].mo));
      const ul = tao("ul");
      ds.forEach((c) => ul.append(tao("li", null, c.ten)));
      a.append(ul);
      o.append(a);
    }
  }

  function veHeroTrangThai() {
    const t = st.toi, el = $("heroTrangThai");
    if (!t) el.textContent = "Mỗi tài khoản có 1 lượt miễn phí";
    else if (t.vip) el.textContent = "Bạn đang là thành viên VIP";
    else if (t.mienPhiP4) el.textContent = "Bạn còn 1 lượt giải mã miễn phí";
    else el.textContent = t.luotQue > 0 ? `Bạn còn ${t.luotQue} quẻ đã thanh toán` : `Lượt tiếp theo ${st.ch ? tien(st.ch.giaQue) : "50.000"}đ / quẻ`;
  }

  // ------------------------------------------------------------ danh mục chuyên đề

  function veDanhMuc() {
    if (!st.ch) return;
    const tabs = $("tabPhan");
    tabs.replaceChildren();
    for (const phan of [4, 5, 6, 7]) {
      if (!st.ch.chuyenDe.some((c) => c.phan === phan)) continue;
      const b = tao("button", "tab" + (phan === st.phanXem ? " tab-active" : ""), PHAN[phan].ngan);
      b.type = "button"; b.setAttribute("role", "tab"); b.setAttribute("aria-selected", String(phan === st.phanXem));
      b.onclick = () => {
        st.phanXem = phan;
        const dau = st.ch.chuyenDe.find((c) => c.phan === phan);
        if (dau && (st.ch.chuyenDe.find((c) => c.ma === st.chon) || {}).phan !== phan) st.chon = dau.ma;
        veDanhMuc();
      };
      tabs.append(b);
    }
    const o = $("danhMuc");
    o.replaceChildren();
    for (const c of st.ch.chuyenDe.filter((x) => x.phan === st.phanXem)) {
      const l = tao("label", "muc");
      const r = document.createElement("input");
      r.type = "radio"; r.name = "chuyenDe"; r.value = c.ma; r.id = "cd-" + c.ma; r.checked = c.ma === st.chon;
      r.onchange = () => { st.chon = c.ma; veGiaiThich(); };
      const chu = tao("span", "chu");
      chu.append(tao("span", "ten", c.ten), tao("span", "phu", c.chuong));
      const [lop, nhan] = nhanGoi(c.phan);
      l.append(r, chu, tao("span", "badge badge-sm " + lop, nhan));
      o.append(l);
    }
    veGiaiThich();
  }

  function veGiaiThich() {
    const c = st.ch && st.ch.chuyenDe.find((x) => x.ma === st.chon);
    if (!c) return;
    const g = tien(st.ch.giaQue);
    const can = (c.can || []).map((k) => CAN_TEN[k] || k).join(", ");
    const goi = {
      4: `Mỗi tài khoản được 1 lượt miễn phí; từ lượt thứ 2 thanh toán ${g}đ / quẻ qua mã QR.`,
      5: "Phần 5 chỉ dành cho thành viên VIP.",
      6: `Dành cho thành viên VIP, mỗi lượt hỏi thanh toán ${g}đ / quẻ qua mã QR.`,
      7: `Dành cho thành viên VIP, mỗi lượt hỏi thanh toán ${g}đ / quẻ qua mã QR.`,
    }[c.phan];
    $("giaiThichGoi").textContent = `${c.ten}. ${goi} Cần nhập: ${can}.`;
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
    const o = {};
    for (const el of $("form").elements) {
      if (!el.name) continue;
      if (el.type === "checkbox") { o[el.name] = o[el.name] || []; if (el.checked) o[el.name].push(el.value); } else o[el.name] = el.value;
    }
    ghi(sessionStorage, KHOA_FORM, JSON.stringify(o));
  }

  function napForm() {
    let o;
    try { o = JSON.parse(doc(sessionStorage, KHOA_FORM) || "null"); } catch { o = null; }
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

  function datNutLuan(dang) {
    const nut = $("nutLuan");
    nut.disabled = dang;
    nut.replaceChildren(dang ? tao("span", "loading loading-spinner loading-sm") : icon("i-sparkles"),
      tao("span", null, dang ? "Đang giải mã…" : "Giải mã vận mệnh"));
  }

  async function luanGiai() {
    loiForm("");
    const c = st.ch && st.ch.chuyenDe.find((x) => x.ma === st.chon);
    if (!c) return;
    const d = docForm();
    const thieu = (c.can || []).find((k) => !d[k]);
    if (thieu) { moMan("giai-ma"); return loiForm("Chuyên đề này cần " + (CAN_TEN[thieu] || thieu) + "."); }
    st.cho = luanGiai;
    if (!st.token) return moDangNhap(false, "Đăng nhập để nhận bài giải mã. Tài khoản mới có 1 lượt Giải mã vận mệnh miễn phí.");
    datNutLuan(true);
    const r = await api("luan", { method: "POST", body: { chuyenDe: c.ma, duLieu: d } });
    datNutLuan(false);
    if (r.status === 200) {
      st.cho = null;
      veBai(r.data.bai);
      moMan("ho-so");
      if (r.data.cachTinh === "mien-phi") bao("Bạn đã dùng lượt giải mã miễn phí của tài khoản.", "info", 3500);
      else if (r.data.cachTinh === "que") bao("Đã dùng 1 quẻ đã thanh toán.");
      return;
    }
    if (r.status === 401) return moDangNhap(false, r.data.loi);
    if (r.status === 402 && r.data.can === "que") return taoDon("que", r.data.loi, !!r.data.vuotGioiHan);
    if (r.status === 402 && r.data.can === "vip") return moVip(r.data.loi);
    st.cho = null;
    loiForm(r.data.loi || "Không giải mã được, vui lòng thử lại.");
  }

  // ------------------------------------------------------------ hồ sơ giải mã

  function veBai(bai) {
    st.bai = bai;
    const g = $("giay");
    g.replaceChildren();
    const dau = tao("div", "dau-giay");
    const trai = tao("div");
    trai.append(tao("b", null, "GIẢI MÃ VẬN MỆNH"), tao("div", "nhan-vocai", "Vocai"));
    const phai = tao("div", "phai");
    phai.append(tao("div", null, "Hồ sơ giải mã cá nhân"), tao("div", null, "Phương pháp Bát Cực Linh Số · vocai.dev"));
    dau.append(trai, phai);
    g.append(dau, tao("p", "ngay", `Ngày ${bai.ngay.d} tháng ${bai.ngay.m} năm ${bai.ngay.y}`));
    g.append(tao("h1", null, bai.tieuDe), tao("p", "phu-de", `Phương pháp Bát Cực Linh Số (Số Tự Năng Lượng Học) · ${bai.tenChuyenDe}`));
    if (typeof bai.diem === "number") {
      const dd = tao("div", "diem");
      dd.append(tao("span", null, `Điểm tham khảo ${bai.diem}/100`));
      g.append(dd);
    }
    for (const k of bai.khoi) {
      if (k.tieuDe) g.append(tao("h2", null, k.tieuDe));
      if (k.bang) {
        const cuon = tao("div", "cuon-ngang"), t = document.createElement("table");
        const cot = k.bang.cot;
        if (cot && cot.length >= 4) t.className = "stack";
        if (cot) {
          const th = document.createElement("thead"), tr = document.createElement("tr");
          cot.forEach((x) => tr.append(tao("th", null, x)));
          th.append(tr); t.append(th);
        }
        const tb = document.createElement("tbody");
        for (const dong of k.bang.dong) {
          const tr = document.createElement("tr");
          dong.forEach((x, i) => {
            const o = tao(!cot && i === 0 ? "th" : "td", null, x);
            if (cot && cot[i]) o.dataset.l = cot[i];
            tr.append(o);
          });
          tb.append(tr);
        }
        t.append(tb);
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
    $("hoSoTrong").hidden = true;
    if (st.man !== "ho-so") $("chamHoSo").hidden = false;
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
      const t = tao("textarea"); t.value = chu; t.setAttribute("readonly", ""); t.style.position = "fixed"; t.style.opacity = "0";
      document.body.append(t); t.focus(); t.select(); t.setSelectionRange(0, chu.length);
      let ok = false;
      try { ok = document.execCommand("copy"); } catch { ok = false; }
      t.remove(); return ok;
    }
  }

  function inBai(laPdf) {
    if (laPdf) bao("Chọn máy in “Lưu thành PDF” (Save as PDF) để xuất file.", "info", 3500);
    setTimeout(() => {
      try { window.print(); } catch { bao("Trình duyệt này không cho in. Hãy mở app bằng Safari hoặc Chrome.", "warning", 4000); }
    }, laPdf ? 300 : 0);
  }

  // ------------------------------------------------------------ tài khoản

  function veTaiKhoan() {
    const t = st.toi;
    $("tkKhach").hidden = !!t;
    $("tkThanhVien").hidden = !t;
    if (t) {
      $("tkTen").textContent = t.ten || "Thành viên";
      $("tkMa").textContent = t.taiKhoan;
      $("tkVipNhan").hidden = !t.vip;
      $("tkMienPhi").textContent = t.mienPhiP4 ? "Còn 1" : "Đã dùng";
      $("tkQue").textContent = String(t.luotQue);
      $("tkVip").textContent = t.vip ? "Đang dùng" : "Chưa có";
      $("tkVipMoTa").textContent = t.vip
        ? "Hết hạn ngày " + new Date(t.vipDen).toLocaleDateString("vi-VN")
        : "Mở Phần 5, quyền hỏi Phần 6 và Phụ lục";
    }
    veBangGia();
  }

  function veBangGia() {
    if (!st.ch) return;
    const g = tien(st.ch.giaQue) + "đ / quẻ", v = `${tien(st.ch.giaVip)}đ / ${st.ch.vipNgay} ngày`;
    const dong = [
      ["Phần 4 · Giải mã vận mệnh", "Lượt 1 miễn phí, từ lượt 2 trả theo quẻ" + (st.ch.vipGomP4 ? " (VIP không giới hạn)" : ""), g],
      ["Phần 5 · Giải mã chuyên sâu", "Cần gói VIP", v],
      ["Phần 6 · Giải mã bí truyền", "Cần VIP, mỗi lượt trả theo quẻ", g],
      ["Phụ lục · Mệnh quái, hôn phối", "Cần VIP, mỗi lượt trả theo quẻ", g],
    ];
    const tb = $("bangGia").tBodies[0];
    tb.replaceChildren();
    for (const d of dong) {
      const tr = document.createElement("tr");
      d.forEach((x, i) => tr.append(tao(i === 0 ? "th" : "td", null, x)));
      tb.append(tr);
    }
  }

  let cheDangKy = false;
  function moDangNhap(dangKy, lyDo) {
    cheDangKy = dangKy;
    $("tieuDeDn").textContent = dangKy ? "Đăng ký tài khoản" : "Đăng nhập";
    $("nutDn").textContent = dangKy ? "Đăng ký" : "Đăng nhập";
    $("oTen").hidden = !dangKy;
    $("hoiChe").textContent = dangKy ? "Đã có tài khoản?" : "Chưa có tài khoản?";
    $("nutDoiChe").textContent = dangKy ? "Đăng nhập" : "Đăng ký";
    $("formDn").elements.matKhau.autocomplete = dangKy ? "new-password" : "current-password";
    const l = $("loiDn");
    l.hidden = !lyDo; l.textContent = lyDo || ""; l.className = "nhat";
    if (!$("hopDangNhap").open) $("hopDangNhap").showModal();
  }

  async function guiDangNhap(e) {
    e.preventDefault();
    const f = $("formDn"), l = $("loiDn");
    const body = { taiKhoan: f.elements.taiKhoan.value, matKhau: f.elements.matKhau.value, ten: f.elements.ten.value };
    $("nutDn").disabled = true;
    const r = await api(cheDangKy ? "dang-ky" : "dang-nhap", { method: "POST", body });
    $("nutDn").disabled = false;
    if (r.status !== 200) {
      l.className = "alert alert-error alert-soft"; l.textContent = r.data.loi || "Không thực hiện được."; l.hidden = false;
      return;
    }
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
    $("lyDoVip").hidden = !lyDo;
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
      if (loai === "vip" && $("hopVip").open) { $("loiVip").textContent = r.data.loi; $("loiVip").hidden = false; } else { moMan("giai-ma"); loiForm(r.data.loi); }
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
    document.dispatchEvent(new CustomEvent("gmvm:don", { detail: d }));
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

  // ------------------------------------------------------------ PWA

  function dangKyPwa() {
    if (!("serviceWorker" in navigator) || location.protocol !== "https:") return;
    navigator.serviceWorker.register("sw.js").catch(() => { /* khung nhúng không cho phép: bỏ qua */ });
  }

  // ------------------------------------------------------------ khởi động

  async function batDau() {
    { const t = document.documentElement.getAttribute("data-theme"); datTheme(t === "vanmenh-sang" || t === "light" ? "vanmenh-sang" : "vanmenh-toi", false); }
    $("chuyenTheme").addEventListener("change", (e) => datTheme(e.target.checked ? "vanmenh-sang" : "vanmenh-toi", true));
    veVongSao();
    napForm();
    $("form").addEventListener("input", luuForm);
    $("form").addEventListener("change", luuForm);
    $("form").addEventListener("submit", (e) => { e.preventDefault(); luanGiai(); });
    $("nutXoa").onclick = () => {
      $("form").reset(); ghi(sessionStorage, KHOA_FORM, null); loiForm("");
      bao("Đã xóa dữ liệu trong form.", "info");
    };
    $("nutPdf").onclick = () => inBai(true);
    $("nutIn").onclick = () => inBai(false);
    $("nutChep").onclick = async () => { if (st.bai) bao((await chep(vanBan(st.bai))) ? "Đã sao chép bài giải mã." : "Không sao chép được.", "info"); };
    $("formDn").addEventListener("submit", guiDangNhap);
    $("nutDoiChe").onclick = () => moDangNhap(!cheDangKy);
    $("nutMuaVip").onclick = () => taoDon("vip", "", false);
    $("tkNutDn").onclick = () => moDangNhap(false);
    $("tkNutDk").onclick = () => moDangNhap(true);
    $("tkMuaVip").onclick = () => moVip("");
    $("tkThoat").onclick = async () => { await api("dang-xuat", { method: "POST" }); datToken(""); bao("Đã đăng xuất.", "info"); };
    $("hopQr").addEventListener("close", dungTheoDoi);
    $("hopDangNhap").addEventListener("close", () => { if (!st.token) st.cho = null; });
    document.querySelectorAll(".chep").forEach((b) => {
      b.onclick = async () => { if (await chep($(b.dataset.chep).textContent)) bao("Đã chép.", "info"); };
    });
    document.addEventListener("visibilitychange", () => { if (!document.hidden && st.token) api("toi"); });
    window.addEventListener("hashchange", () => denMan(location.hash.slice(1)));
    denMan(location.hash.slice(1) || "trang-chu", false);
    dangKyPwa();

    const ch = await api("cau-hinh");
    if (ch.status !== 200) { bao(ch.data.loi || "Không tải được cấu hình.", "error", 6000); return; }
    st.ch = ch.data;
    veMoiNoi();
    if (st.token) await api("toi");
  }

  batDau();
})();
