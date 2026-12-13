// © 2026 Trận Pháp Kỳ Môn. Bảo lưu mọi quyền — xem tệp LICENSE.
// Quy tắc tính và tra cứu của mô-đun.
//   KM.B9.tinh(chiGio) → { chi, cung }
(function (KM) {
  "use strict";
  var T = KM.BangTra;
  function tinh(chiG) { var chi = T.MA_TINH[chiG % 4]; return { chi: chi, cung: T.CHI_CUNG[chi] }; }
  KM.B9 = { tinh: tinh };
})(typeof module !== "undefined" && module.exports ? (require("./bang-tra.js"), module.exports = require("./km.js")) : KM);
