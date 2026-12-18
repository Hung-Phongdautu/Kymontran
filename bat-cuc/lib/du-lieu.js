// © 2026 Vocai — Giải mã vận mệnh. Bảo lưu mọi quyền — xem tệp LICENSE ở gốc kho.
// Dữ liệu tra cứu của Bát Cực Linh Số, rút từ giáo trình nội bộ "Bát Cực Linh Số – Số Tự Năng Lượng Học".
// Lời diễn giải được viết gọn lại; số chương ghi trong ngoặc để đối chiếu với giáo trình.

/** Tám từ trường. cap: cặp số theo cấp năng lượng 1 (mạnh nhất) → 4 (nhẹ nhất) (Ch.21). */
export const SAO = {
  "thien-y": {
    ten: "Thiên Y", hanh: "Thổ", cat: true, chu: "tài phú, hôn nhân",
    cap: [["13", "31"], ["68", "86"], ["49", "94"], ["27", "72"]],
    tinhCach: "Lương thiện, rộng rãi, có duyên tiền bạc và duyên vợ chồng.",
    taiVan: "Chủ chính tài: tiền đến từ chuyên môn, đầu tư thực chất; cấp 1–2 kiếm tiền nhẹ, cấp 3–4 tích lũy chậm.",
    suNghiep: "Được tin giao nguồn lực; hợp tài chính, y dược, giáo dục, bất động sản.",
    honNhan: "Chính đào hoa: 13, 68 dễ gặp người để kết hôn; 49, 72 duyên đến chậm, nghĩ nhiều mà ít quyết.",
    sucKhoe: "Cẩn thận huyết áp, tim mạch khi đi kèm Ngũ Quỷ; dễ tin người mà bị lừa tiền.",
    hoaGiai: "Đặt Diên Niên sau Thiên Y để giữ tiền; tránh 0 xen giữa (tiền ẩn, khó thu về).",
  },
  "sinh-khi": {
    ten: "Sinh Khí", hanh: "Mộc", cat: true, chu: "quý nhân, niềm vui",
    cap: [["14", "41"], ["67", "76"], ["39", "93"], ["28", "82"]],
    tinhCach: "Lạc quan, dễ gần, bạn bè nhiều, gặp chuyện thường có người đỡ.",
    taiVan: "Tiền đến gián tiếp qua quý nhân, khách hàng, người giới thiệu.",
    suNghiep: "Vượng cho ngoại giao, phát triển thị trường, khởi sự dự án mới.",
    honNhan: "Sinh Khí + Thiên Y (413, 768) là tượng kết hôn thuận.",
    sucKhoe: "Từ trường có lợi cho sức khỏe; ăn uống tụ tập nhiều cần giữ dạ dày.",
    hoaGiai: "Quá nhiều Sinh Khí mà thiếu sao chủ đích dễ an phận: nối thêm Thiên Y hoặc Diên Niên.",
  },
  "dien-nien": {
    ten: "Diên Niên", hanh: "Kim", cat: true, chu: "sự nghiệp, năng lực",
    cap: [["19", "91"], ["78", "87"], ["34", "43"], ["26", "62"]],
    tinhCach: "Trách nhiệm, quyết đoán, tự tin, yêu cầu cao với mình và người.",
    taiVan: "Giữ tiền tốt nhất trong tám từ trường; tích sản qua lao động và quản trị.",
    suNghiep: "Trụ cột tổ chức, hợp quản lý, kỹ thuật, pháp chế; dễ thăng tiến bằng thực lực.",
    honNhan: "Nữ dùng nhiều 19/91 dễ cường thế, khó kết hôn hoặc lấn át chồng; nữ nên dùng 34/43.",
    sucKhoe: "Tốt cho thể lực; ôm việc lâu ngày thì vai gáy, áp lực tinh thần.",
    hoaGiai: "Nối Sinh Khí phía sau (1914) để công việc vui vẻ, giảm áp lực.",
  },
  "phuc-vi": {
    ten: "Phục Vị", hanh: "Mộc", cat: true, chu: "chờ đợi, tích lũy",
    cap: [["11", "22"], ["88", "99"], ["66", "77"], ["33", "44"]],
    tinhCach: "Kiên nhẫn, thận trọng, hay suy nghĩ, ngại thay đổi.",
    taiVan: "Thu nhập đều, ưu tiên an toàn vốn; kéo dài tính chất của sao đứng trước.",
    suNghiep: "Hợp nghiên cứu, kiểm toán, việc cần tỉ mỉ; ra quyết định chậm.",
    honNhan: "Dễ thụ động, chờ đợi trong tình cảm.",
    sucKhoe: "Số lặp quá dày dễ sinh bệnh kéo dài (Ch.30, 49).",
    hoaGiai: "Đặt sau cát tinh để kéo dài cát; tránh đặt sau hung tinh (kéo dài cái hung).",
  },
  "tuyet-menh": {
    ten: "Tuyệt Mệnh", hanh: "Kim", cat: false, chu: "đầu tư, quyết liệt",
    cap: [["12", "21"], ["69", "96"], ["48", "84"], ["37", "73"]],
    tinhCach: "Dám nghĩ dám làm, nghĩa khí, nóng vội, dễ cực đoan được ăn cả ngã về không.",
    taiVan: "Kiếm nhanh tiêu nhanh; đứng cuối số thì dễ thất thoát, nợ nần, kiện tụng.",
    suNghiep: "Nhạy đầu tư mạo hiểm, xử lý khủng hoảng; thiếu kiên nhẫn khi làm nhóm.",
    honNhan: "Tình cảm mạnh mẽ nhưng dễ đổi ý; nữ dễ 'vợ chồng nội chiến' khi ở đuôi.",
    sucKhoe: "Gan, mật, thận; giấc ngủ; tai nạn bất ngờ.",
    hoaGiai: "Thiên Y hóa giải Tuyệt Mệnh: nối Thiên Y ngay sau (1213, 6968); không để ở đuôi.",
  },
  "ngu-quy": {
    ten: "Ngũ Quỷ", hanh: "Hỏa", cat: false, chu: "trí tuệ, biến động",
    cap: [["18", "81"], ["79", "97"], ["36", "63"], ["24", "42"]],
    tinhCach: "Thông minh, nhiều ý tưởng, đa nghi, tâm trí luôn xoay chuyển.",
    taiVan: "Tiền ra vào bất ngờ, dễ có khoản chi ngoài dự kiến; ở đuôi thì hao tài ngầm.",
    suNghiep: "Hợp sáng tạo, lập trình, chiến lược, việc ban đêm; dễ đổi việc.",
    honNhan: "Thiên đào hoa: dễ có người thứ ba, hôn nhân đa biến.",
    sucKhoe: "Tim mạch, huyết áp, mất ngủ do thức khuya; tai nạn chảy máu.",
    hoaGiai: "Sinh Khí + Thiên Y + Diên Niên theo đúng thứ tự (141319) để dẫn trí tuệ thành kết quả.",
  },
  "luc-sat": {
    ten: "Lục Sát", hanh: "Thủy", cat: false, chu: "đào hoa, cảm xúc",
    cap: [["16", "61"], ["47", "74"], ["38", "83"], ["29", "92"]],
    tinhCach: "Tinh tế, nhạy cảm, có duyên khác giới, hay lo âu, do dự.",
    taiVan: "Kiếm tốt ở dịch vụ, làm đẹp, nhà hàng; chi tiêu theo cảm xúc.",
    suNghiep: "Chăm sóc khách hàng giỏi; gặp áp lực dễ nản.",
    honNhan: "Đào hoa lệch, dễ vướng rắc rối tình cảm; nữ có Lục Sát ở đuôi tình cảm bất hòa.",
    sucKhoe: "Da, dạ dày, tâm trạng u uất.",
    hoaGiai: "Diên Niên hóa giải Lục Sát: đặt 19 / 87 / 34 (nữ ưu tiên 34, 43) sau Lục Sát.",
  },
  "hoa-hai": {
    ten: "Họa Hại", hanh: "Thổ", cat: false, chu: "khẩu tài, thị phi",
    cap: [["17", "71"], ["89", "98"], ["46", "64"], ["23", "32"]],
    tinhCach: "Ăn nói giỏi, cần thể diện, thẳng miệng dễ mất lòng.",
    taiVan: "Kiếm tiền bằng lời nói (bán hàng, đào tạo, tư vấn); hao tiền vì sĩ diện, tranh chấp.",
    suNghiep: "Thuyết phục nhanh nhưng thiếu cát tinh bọc hậu dễ bị phàn nàn, tiểu nhân.",
    honNhan: "Vợ chồng hay cãi vã vì chuyện nhỏ.",
    sucKhoe: "Cổ họng, hô hấp, răng miệng; miễn dịch kém.",
    hoaGiai: "Sinh Khí hóa giải Họa Hại: 14 hoặc 154 sau Họa Hại để lời nói thành thiện cảm.",
  },
};

export const THU_TU_SAO = ["thien-y", "sinh-khi", "dien-nien", "phuc-vi", "tuyet-menh", "ngu-quy", "luc-sat", "hoa-hai"];

/** Bảng tra cặp hai chữ số (1–9, trừ 5) → [mã sao, cấp]. */
export const CAP_SO = {};
for (const ma of THU_TU_SAO) {
  SAO[ma].cap.forEach((cap, i) => cap.forEach((s) => { CAP_SO[s] = [ma, i + 1]; }));
}

export const NHAN_CAP = { 1: "rất mạnh", 2: "mạnh", 3: "vừa", 4: "nhẹ" };

/** Tổ hợp năng lượng hai từ trường liền nhau: TO_HOP[trước][sau] (Ch.22). */
export const TO_HOP = {
  "dien-nien": {
    "sinh-khi": "Quý nhân đem công việc tốt đến; cách làm lãnh đạo, giáo viên, lợi học hành và thăng chức.",
    "thien-y": "Muốn tự làm chủ, giỏi đầu tư gây dựng sự nghiệp.",
    "dien-nien": "Năng lực chuyên môn mạnh, có quyền và tài lãnh đạo.",
    "phuc-vi": "Tích lũy năng lượng Diên Niên, năng lực ngày càng vững.",
    "luc-sat": "Làm hành chính, dịch vụ; khéo xử lý quan hệ.",
    "hoa-hai": "Công việc cần tài ăn nói; có năng lực và khẩu tài.",
    "ngu-quy": "Công việc cần đầu óc linh hoạt, vận động trí óc mạnh.",
    "tuyet-menh": "Công việc cần gan dạ; muốn mua nhà, đầu tư, quản lý tài chính.",
  },
  "sinh-khi": {
    "sinh-khi": "Năng lượng quý nhân được nhân đôi.",
    "thien-y": "Hiểu bạn bè, hào phóng với bạn, nhân duyên tốt, chi không ít tiền cho bạn bè.",
    "dien-nien": "Làm việc vui vẻ, ít áp lực; lợi việc học.",
    "phuc-vi": "Tích lũy năng lượng Sinh Khí, quý nhân ngày càng mạnh.",
    "luc-sat": "Nhân duyên tốt, nhiệt tình, giao tiếp tốt.",
    "hoa-hai": "Lời nói có giá trị, nói người ta nghe và thích.",
    "ngu-quy": "Động não, nhiều ý tưởng, có phương án xử lý rõ ràng.",
    "tuyet-menh": "Làm việc liều mà vẫn vui vẻ.",
  },
  "thien-y": {
    "sinh-khi": "Quý nhân đem tài phú đến.",
    "thien-y": "Tài phú được tăng cường, có tượng hôn nhân.",
    "dien-nien": "Kiếm tiền bằng năng lực chuyên môn; Diên Niên lớn Thiên Y nhỏ thì vất vả ít tiền, ngược lại thì nhẹ nhàng mà tiền lớn.",
    "phuc-vi": "Kiên định chờ đợi mà dựng nên tài phú lớn.",
    "luc-sat": "Kiếm tiền qua nghề dịch vụ, công việc cần tỉ mỉ.",
    "hoa-hai": "Kiếm tiền bằng tài ăn nói: bán hàng, diễn giảng, dẫn chương trình.",
    "ngu-quy": "Kiếm tiền bằng tài hoa, ý tưởng; việc cần đầu óc cường độ cao.",
    "tuyet-menh": "Kiếm tiền nhờ liều mình cố gắng hoặc đầu tư, quản lý tài chính.",
  },
  "phuc-vi": {
    "sinh-khi": "Sinh Khí được kéo dài.",
    "thien-y": "Thiên Y được kéo dài.",
    "dien-nien": "Nỗ lực làm việc nhưng có phần bị động.",
    "phuc-vi": "Tích lũy chờ bùng phát, Phục Vị càng mạnh.",
    "luc-sat": "Lục Sát được kéo dài: do dự, đào hoa dây dưa.",
    "hoa-hai": "Họa Hại được kéo dài: cứng miệng kéo dài.",
    "ngu-quy": "Ngũ Quỷ được kéo dài: suy nghĩ biến động kéo dài.",
    "tuyet-menh": "Tuyệt Mệnh được kéo dài.",
  },
  "luc-sat": {
    "sinh-khi": "Nhân duyên giao tiếp linh hoạt.",
    "thien-y": "Dễ vì khác giới mà hao tài; đào hoa lệch ảnh hưởng hôn nhân.",
    "dien-nien": "Công việc không vui, hay u uất, thiếu quyết đoán.",
    "phuc-vi": "Tích lũy rồi tăng thế Lục Sát.",
    "luc-sat": "U uất tăng, cảm xúc bất ổn, quan hệ dễ đột ngột xấu đi.",
    "hoa-hai": "Nói không ai đáp, tình cảm không tốt.",
    "ngu-quy": "Suy nghĩ khó nắm bắt, cảm xúc phức tạp.",
    "tuyet-menh": "Rất u uất, thiếu đam mê.",
  },
  "hoa-hai": {
    "sinh-khi": "Tự cho mình rất tốt, nói ra dễ bị bàn tán.",
    "thien-y": "Thích tiêu tiền, sĩ diện, hay mua sắm.",
    "dien-nien": "Tin đồn, chuyện phiếm; quyền lãnh đạo bị đe dọa, làm rồi dễ hối hận.",
    "phuc-vi": "Cứng miệng, cố chấp, tự cho là đúng.",
    "luc-sat": "Không có tâm trạng nói chuyện, lời nói dễ làm mất lòng.",
    "hoa-hai": "Nói thẳng rước khẩu thiệt, tranh cãi, nóng tính.",
    "ngu-quy": "Suy nghĩ rước thị phi.",
    "tuyet-menh": "Cách làm rước thị phi; cẩn thận sự cố giao thông.",
  },
  "ngu-quy": {
    "sinh-khi": "Giao tiếp khéo léo.",
    "thien-y": "Vì suy nghĩ không thực tế mà hao tài.",
    "dien-nien": "Vừa làm vừa nghĩ, nghĩ nhiều, dễ lệch bước trong công việc.",
    "phuc-vi": "Tích lũy chờ bùng phát, tăng thế Ngũ Quỷ.",
    "luc-sat": "Cảm xúc biến hóa, thiếu cảm giác an toàn.",
    "hoa-hai": "Lời nói khác thường, người khác khó hiểu.",
    "ngu-quy": "Tài hoa nhất mà cũng bất ổn nhất; suy nghĩ đa biến.",
    "tuyet-menh": "Rất xung động, nghĩ và làm khác thường.",
  },
  "tuyet-menh": {
    "thien-y": "Có tiền là đi đầu tư, tính chưa chu toàn dễ phá tài.",
    "sinh-khi": "Vui vẻ nỗ lực vì lý tưởng lớn nhưng chưa chắc thành hiện thực.",
    "dien-nien": "Ngại làm việc, công việc nhiều khó khăn; quan hệ kém.",
    "phuc-vi": "Tích lũy xung động, đã xung là xung mạnh; rất liều trong công việc và tình cảm.",
    "luc-sat": "Mang cảm xúc theo, vất vả, cảm giác bị ép.",
    "hoa-hai": "Nói năng xung động, dễ làm tổn thương người khác.",
    "ngu-quy": "Có thông tin tốt là nắm ngay, dám làm; năng lượng cao, cần giữ sức khỏe.",
    "tuyet-menh": "Cẩu thả, kích động, dễ cực đoan và phá tài; tránh cờ bạc.",
  },
};

/** Ý nghĩa chữ số đơn khi nằm cuối số (Ch.27). */
export const SO_DON_CUOI = {
  1: "Nội tâm cô độc nhưng có năng lực.", 2: "Có duyên tín ngưỡng, linh tính.", 3: "Nhân duyên quý nhân vượng, chăm chỉ.",
  4: "Cát tường, duyên quý nhân.", 5: "Dễ dính kiện tụng, tranh chấp giấy tờ (hợp nghề pháp luật).", 6: "Hư thực lẫn lộn: cẩn thận lừa và bị lừa.",
  7: "Do dự, nghĩ ngợi lan man.", 8: "Áp lực khá lớn.", 9: "Trí tuệ, biết kiếm tiền.", 0: "Bỏ ra nhiều mà hồi báo ít.",
};

/** Chữ số ở vị trí thứ ba tính từ cuối (Ch.27). */
export const SO_VI_TRI_3 = {
  1: "Tượng nghỉ ngơi, hơi lười, ít muốn làm.", 2: "Thể trạng yếu, dễ chán nản.", 3: "Không chịu thua, hay tranh luận, cẩn thận va chạm.",
  4: "Thích nghiên cứu kỹ thuật, hay ở nhà, tự cho mình đúng.", 5: "Công việc, tình cảm dễ dậm chân, kéo dài hiện trạng.", 6: "Nhiều chuyện vui, có tài vận, dễ thành công.",
  7: "Khẩu tài, dễ biến hóa, cẩn thận chữ tín và pháp luật.", 8: "Tài vận, sự nghiệp khá, an phận, có nguyên tắc.", 9: "Yêu cái đẹp, hoạt bát, giỏi tạo không khí và hoạch định.",
  0: "Có năng lực mà chưa phát huy được.",
};

/** Chữ số ở vị trí thứ năm tính từ cuối (Ch.27). */
export const SO_VI_TRI_5 = {
  1: "Có tài lãnh đạo, hợp dẫn dắt đội nhóm làm thương mại.", 2: "Khéo ăn nói nhưng cẩn thận mưu mẹo, người khác khó đoán.", 3: "Dễ cực đoan, thích làm một mình, cường thế.",
  4: "Quan hệ tốt, nhiều quý nhân.", 5: "Nóng vội, cẩn thận tai nạn xe, va chạm (hợp ngành công an, pháp luật).", 6: "Thông minh, liều, dễ phá tài và thị phi.",
  7: "Dễ dậm chân, cố chấp, tiêu cực; để ý cổ gáy.", 8: "Tầm nhìn xa, trượng nghĩa, hành động mạnh.", 9: "Biết gom nguồn lực, tay trắng dựng nghiệp.",
  0: "Bỏ ra nhiều mà khó có kết quả.",
};

/** 0 và 5 xen trong từ trường (Ch.24–26, 81–89). */
export const KHONG_NAM = {
  0: { ten: "0 — ẩn", y: "che giấu, làm yếu từ trường: điều tốt khó lộ ra, điều xấu âm thầm" },
  5: { ten: "5 — hiện", y: "phô bày, kéo dài và tăng cường từ trường đi kèm" },
};

/** Ý nghĩa 0 / 5 xen giữa theo từng từ trường (Ch.82–89). */
export const KHONG_NAM_SAO = {
  "thien-y": { 0: "Tiền có mà không thấy (tài sản ẩn, bị ép giá, cho vay khó đòi); tình cảm kín, dễ yêu thầm hoặc vợ chồng xa cách.", 5: "Tài phú tăng mạnh, tình cảm nồng ấm và rõ ràng." },
  "dien-nien": { 0: "Năng lực bị che, làm nhiều mà ít người thấy; khó phát huy.", 5: "Năng lực bộc lộ, càng làm càng mạnh nhưng áp lực cũng lớn." },
  "sinh-khi": { 0: "Quý nhân ẩn, khó biết ai giúp mình; dễ phạm tiểu nhân.", 5: "Quý nhân hiện rõ và ngày càng nhiều." },
  "phuc-vi": { 0: "Chờ đợi kéo dài, dễ trì trệ.", 5: "Duy trì, kéo dài năng lượng sao đứng trước." },
  "tuyet-menh": { 0: "Năng lượng tiêu cực dồn đến đỉnh rồi rơi vào khoảng không: cẩn thận đầu tư thất bại, rủi ro lớn.", 5: "Xung lực tăng, đầu tư lớn, cẩn thận va quẹt, phạt vi phạm." },
  "ngu-quy": { 0: "Lo nghĩ ngầm, khó ngủ, huyết áp thất thường; dễ hướng về tu tập.", 5: "Biến động tăng, cẩn thận tai nạn chảy máu." },
  "luc-sat": { 0: "U uất giấu kín, chuyện không vui khó nói ra; nữ dễ sóng gió tình cảm.", 5: "Cảm xúc lộ ra, đào hoa rõ, dễ sự cố trong nhà, trong xe." },
  "hoa-hai": { 0: "Bệnh ẩn, thị phi ngầm; khi phát thì nặng.", 5: "Khẩu thiệt tăng, bệnh hay tái phát." },
};

/** Số đuôi bất lợi hôn nhân nữ giới (Ch.54–55). */
export const DUOI_NU = [
  { so: ["901", "109", "807", "708"], y: "tình cảm dễ nhạt (Diên Niên bị che, nữ quá cường thế)" },
  { so: ["106", "601", "3085", "8035", "1506", "3508", "6501", "8503"], y: "tình cảm dễ bất hòa (Lục Sát ở đuôi)" },
  { so: ["108", "801", "907", "709", "188", "811", "977", "799"], y: "vợ chồng dễ nóng giận (Ngũ Quỷ ở đuôi)" },
  { so: ["107", "701", "908", "809", "177", "711", "988", "899"], y: "vợ chồng dễ cãi vã (Họa Hại ở đuôi)" },
  { so: ["102", "201", "906", "609", "122", "211", "966", "699"], y: "vợ chồng dễ 'nội chiến' (Tuyệt Mệnh ở đuôi)" },
];

/** Hôn biến: 103, 301, 608, 806, 388, 833, 618, 816 (Ch.24, 26). */
export const HON_BIEN = ["103", "301", "608", "806", "388", "833", "618", "816"];

/** Cách hóa giải hung tinh bằng cát tinh (Ch.32, 50, 53). */
export const HOA_GIAI = {
  "tuyet-menh": { bang: "thien-y", vd: ["13", "153", "68"], y: "Thiên Y hóa Tuyệt Mệnh — tài phú hóa đầu tư." },
  "luc-sat": { bang: "dien-nien", vd: ["19", "159", "43"], y: "Diên Niên hóa Lục Sát — lý trí dẫn cảm xúc (nữ dùng 43 thay 19)." },
  "hoa-hai": { bang: "sinh-khi", vd: ["14", "154", "1419"], y: "Sinh Khí hóa Họa Hại — quý nhân hóa tiểu nhân." },
  "ngu-quy": { bang: "dien-nien", vd: ["199", "141319", "14134"], y: "Diên Niên + Phục Vị, hoặc chuỗi Sinh Khí + Thiên Y + Diên Niên theo đúng thứ tự." },
  "phuc-vi": { bang: "sinh-khi", vd: ["14", "67", "13", "68"], y: "Phục Vị dùng Sinh Khí hoặc Thiên Y để khởi động." },
};

/** Lạc Thư: tám đường ngang, dọc, chéo (Ch.52). */
export const LAC_THU_DUONG = [[4, 9, 2], [3, 5, 7], [8, 1, 6], [4, 3, 8], [9, 5, 1], [2, 7, 6], [4, 5, 6], [2, 5, 8]];

/** Ngũ hành chữ số theo Hà Đồ (Ch.52, 76–78). */
export const HANH_SO = { 1: "Thủy", 6: "Thủy", 2: "Hỏa", 7: "Hỏa", 3: "Mộc", 8: "Mộc", 4: "Kim", 9: "Kim", 5: "Thổ", 0: "Thổ" };

/** Quẻ Hậu thiên theo số Lạc Thư (dùng cho tượng ý chữ số và mệnh quái). */
export const QUE = {
  1: { ten: "Khảm", hanh: "Thủy", huong: "Bắc", tuong: "trí tuệ, giao lưu, cũng chủ hiểm trở" },
  2: { ten: "Khôn", hanh: "Thổ", huong: "Tây Nam", tuong: "bao dung, nhẫn nại, mẹ, đất đai" },
  3: { ten: "Chấn", hanh: "Mộc", huong: "Đông", tuong: "khởi động, tiếng tăm, hành động" },
  4: { ten: "Tốn", hanh: "Mộc", huong: "Đông Nam", tuong: "gió, lan tỏa, giao thương" },
  5: { ten: "Trung cung", hanh: "Thổ", huong: "Trung tâm", tuong: "trục giữa, phóng đại cái đi kèm" },
  6: { ten: "Càn", hanh: "Kim", huong: "Tây Bắc", tuong: "trời, cha, tiền bạc, quyền lực" },
  7: { ten: "Đoài", hanh: "Kim", huong: "Tây", tuong: "lời nói, niềm vui, thiếu nữ" },
  8: { ten: "Cấn", hanh: "Thổ", huong: "Đông Bắc", tuong: "núi, tích trữ, bất động sản" },
  9: { ten: "Ly", hanh: "Hỏa", huong: "Nam", tuong: "lửa, danh tiếng, văn minh" },
};

/** Cửu tinh Tử Bạch (Phụ lục 1). */
export const CUU_TINH = {
  1: "Nhất Bạch Tham Lang (Thủy) — trí tuệ, thanh danh; khi bất lợi bôn ba, thận, tai.",
  2: "Nhị Hắc Cự Môn (Thổ) — điền sản, nhân đinh; khi bất lợi bệnh mạn tính, kiện tụng.",
  3: "Tam Bích Lộc Tồn (Mộc) — hưng gia, công danh; khi bất lợi thị phi, trộm cắp.",
  4: "Tứ Lục Văn Khúc (Mộc) — văn học, học thuật; khi bất lợi phong thấp, ho hen.",
  5: "Ngũ Hoàng Liêm Trinh (Thổ) — trấn trung ương, nên tĩnh không nên động.",
  6: "Lục Bạch Vũ Khúc (Kim) — chức vị, uy quyền; khi bất lợi cô độc, kiện tụng.",
  7: "Thất Xích Phá Quân (Kim) — diễn giảng, ẩm thực; khi bất lợi khẩu thiệt, hao tài.",
  8: "Bát Bạch Tả Phù (Thổ) — tài tinh, điền sản; khi bất lợi tổn thương gân cốt.",
  9: "Cửu Tử Hữu Bật (Hỏa) — hỷ khánh, phát nhanh; khi bất lợi tai họa bất ngờ.",
};

/** 12 Địa Chi (Ch.36). */
export const DIA_CHI = [
  { ten: "Tý", con: "Chuột", hanh: "Thủy", tang: "bàng quang, tai" },
  { ten: "Sửu", con: "Trâu", hanh: "Thổ", tang: "bụng, dạ dày" },
  { ten: "Dần", con: "Hổ", hanh: "Mộc", tang: "gan, mắt" },
  { ten: "Mão", con: "Mèo", hanh: "Mộc", tang: "tay, cột sống cổ" },
  { ten: "Thìn", con: "Rồng", hanh: "Thổ", tang: "dạ dày, vai, ngực" },
  { ten: "Tỵ", con: "Rắn", hanh: "Hỏa", tang: "mặt, răng, họng" },
  { ten: "Ngọ", con: "Ngựa", hanh: "Hỏa", tang: "tim, mắt" },
  { ten: "Mùi", con: "Dê", hanh: "Thổ", tang: "dạ dày, cột sống" },
  { ten: "Thân", con: "Khỉ", hanh: "Kim", tang: "đại tràng, kinh lạc" },
  { ten: "Dậu", con: "Gà", hanh: "Kim", tang: "họng, khí quản" },
  { ten: "Tuất", con: "Chó", hanh: "Thổ", tang: "mệnh môn, cổ chân" },
  { ten: "Hợi", con: "Heo", hanh: "Thủy", tang: "thận, máu, giấc ngủ" },
];

export const THIEN_CAN = ["Giáp", "Ất", "Bính", "Đinh", "Mậu", "Kỷ", "Canh", "Tân", "Nhâm", "Quý"];

/** 12 Trường Sinh (Ch.37): tên giai đoạn và nơi Trường Sinh của mỗi Can (chỉ số Địa Chi). */
export const TRUONG_SINH = ["Trường Sinh", "Mộc Dục", "Quan Đới", "Lâm Quan", "Đế Vượng", "Suy", "Bệnh", "Tử", "Mộ", "Tuyệt", "Thai", "Dưỡng"];
export const TRUONG_SINH_Y = {
  "Trường Sinh": "khởi đầu, như trẻ mới sinh", "Mộc Dục": "chưa thành thục, cần hoàn thiện", "Quan Đới": "trưởng thành, bước vào đời",
  "Lâm Quan": "trung niên lập nghiệp", "Đế Vượng": "cực thịnh như mặt trời giữa trưa", "Suy": "bắt đầu suy", "Bệnh": "sức yếu, cần điều dưỡng",
  "Tử": "kết thúc một chu kỳ", "Mộ": "thu tàng, chờ phát", "Tuyệt": "tận cùng, chuẩn bị đổi mới", "Thai": "manh nha cái mới", "Dưỡng": "nuôi dưỡng thành hình",
};
// Giáp Hợi, Ất Ngọ, Bính Mậu Dần, Đinh Kỷ Dậu, Canh Tỵ, Tân Tý, Nhâm Thân, Quý Mão. Can dương thuận, Can âm nghịch.
export const NOI_TRUONG_SINH = [11, 6, 2, 9, 2, 9, 5, 0, 8, 3];
