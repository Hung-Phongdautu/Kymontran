// © 2026 Trận Pháp Kỳ Môn. Bảo lưu mọi quyền — xem tệp LICENSE.
// Quy tắc tính và tra cứu của mô-đun.
// Quy tắc tính và tra cứu của mô-đun.
(function (KM) {
  "use strict";
  var C = KM.CongCu, T = KM.BangTra;
  function tinh(duong, cungKhoi) {
    var out = {}, s = T.VONG.indexOf(cungKhoi);
    T.BAT_THAN.forEach(function (t, g) { out[T.VONG[C.mod(s + (duong ? g : -g), 8)]] = t; });
    return out;
  }
  KM.B8 = { tinh: tinh };
})(typeof module !== "undefined" && module.exports ? (require("./cong-cu.js"), require("./bang-tra.js"), module.exports = require("./km.js")) : KM);
