// Câu chữ cho phần lầy của game. Chỉ có chữ, không có luật chơi.

const HAI = {
  // Giấy dán trong hẻm. lines: chữ trên giấy, look: nghĩ thầm khi bấm Đọc. where: chỗ dán, các tấm "tấm 1, tấm 2" phải nằm cạnh nhau.
  signs: [
    { at: [2.33, 1.72, 32.4, "W", 0.62, 0.42, "vang"], lines: ["MẤT MỘT CHIẾC", "DÉP BÊN TRÁI", "AI THẤY BÁO 04"], look: "Chữ Khang. Có vẽ hình minh họa, kèm chú thích: giống chiếc này mà ngược lại." },
    { at: [2.33, 1.27, 32.5, "W", 0.56, 0.38, "giay"], lines: ["LỊCH ĐỔ RÁC", "TỐI THỨ 2,  4,  6", "SAU 18 GIỜ"], look: "Bữa nay thứ mấy ta. Để tối xách rác ra đầu hẻm." },
    { at: [2.32, 0.5, 32.3, "W", 0.5, 0.24, "cacton"], lines: ["KHÔNG PHẢI TUI", "KÝ TÊN: ABI"], look: "Nét chữ người, dấu chân chó. Vậy là con Abi có thuê luật sư." },
    { at: [2.33, 1.52, 36.05, "W", 0.74, 0.56, "son"], lines: ["CẤM DÁN", "QUẢNG CÁO", "LÊN TƯỜNG"], look: "Tường mới sơn lại, sạch sẽ hẳn ra." },
    { at: [2.33, 1.5, 30.75, "W", 0.62, 0.42, "cacton"], lines: ["TRÀ ĐÁ 3 NGHÌN", "NGHE CHUYỆN", "TÌNH 5 NGHÌN"], look: "Linh viết. Nghe đâu bữa nào chuyện dở quá thì Linh trả lại tiền." },
    { at: [2.08, 1.62, 34.5, "W", 0.34, 0.27, "giay"], lines: ["TÌM MÈO MƯỚP", "KHÔNG LẠC", "NÓ ĐANG GIẬN"], look: "Ngước lên thì nó nằm ngay trên tường. Nó cũng thấy mình. Nó chưa nguôi." },
    { at: [-2.33, 2.24, 25.88, "E", 0.52, 0.27, "giay"], lines: ["GIỮ YÊN TĨNH", "SAU 22 GIỜ"], look: "Khuya thì đi nhẹ, nói khẽ. Phòng nào cũng có người học bài." },
    { at: [-2.33, 1.86, 25.92, "E", 0.52, 0.36, "hong"], lines: ["ĐÓNG TIỀN NHÀ", "TỪ NGÀY 1 TỚI", "NGÀY 5"], look: "Bác chủ trọ nhận tận tay, có viết giấy biên nhận." },
    { at: [-2.33, 1.5, 25.86, "E", 0.52, 0.36, "giay"], lines: ["TIỀN PHÒNG CHỈ", "ĐƯA TẬN TAY", "BÁC NHẬN"], look: "Ai nhắn tin bảo đổi số tài khoản thì chạy qua hỏi bác trước đã." },
    { at: [-2.27, 1.55, 24.85, "E", 0.54, 0.38, "vang"], lines: ["TẮT BẾP,  KHÓA", "CỬA TRƯỚC KHI", "RA NGOÀI"], look: "Mình tắt bếp chưa ta? Rồi, tắt rồi." },
    { at: [-2.33, 1.86, 23.8, "E", 0.54, 0.28, "giay"], lines: ["GÀ GÁY SAI GIỜ", "XIN ĐỪNG TIN"], look: "Bác chủ trọ viết, sau cái bữa cả xóm dậy đánh răng lúc 2 giờ sáng." },
    { at: [-2.33, 1.48, 23.78, "E", 0.54, 0.28, "vang"], lines: ["GÀ GÁY ĐÚNG", "ĐỒNG HỒ SAI"], look: "Cũng chữ bác chủ trọ, viết hôm sau. Chắc con gà nó giận." },
    { at: [2.33, 1.45, 16.42, "W", 0.5, 0.26, "cacton"], lines: ["QUÉT HẺM CHUNG", "7H SÁNG CN"], look: "Sáng chủ nhật cả xóm ra quét. Bác chủ trọ pha sẵn bình trà." },
    { at: [2.41, 0.56, 18.75, "W", 0.5, 0.32, "giay"], lines: ["ĐÁ VIÊN 5K", "NƯỚC SUỐI 6K", "TRỨNG 4K"], look: "Giá ghi rõ ràng, khỏi hỏi." },
    { at: [2.41, 0.24, 18.72, "W", 0.5, 0.24, "vang"], lines: ["NHẬN ĐỔI PIN CŨ", "LẤY CÂY XANH"], look: "Gom đủ mười cục pin là được một chậu sen đá." },
    { at: [3.95, 1.32, 14.86, "S", 0.5, 0.34, "giay"], lines: ["WIFI: CAPHEVY", "MẬT KHẨU HỎI", "CHỊ VY"], look: "Đúng tên này mới là wifi của quán. Mạng lạ trùng tên thì khỏi vô." },
    { at: [5.27, 0.62, 11.6, "W", 0.62, 0.42, "giay"], lines: ["CHUYỂN KHOẢN", "XIN ĐỢI LOA", "BÁO TIỀN VỀ"], look: "Có loa báo thì cả khách với chị Vy đều yên tâm." },
    { at: [-6.53, 0.68, 22.6, "E", 0.3, 0.16, "vang"], lines: ["SỮA CHUA NÀY", "CÓ CHỦ"], look: "Chữ mình viết. Dán xong thấy yên tâm, ngây thơ vậy đó." },
    { at: [-6.53, 0.44, 22.62, "E", 0.34, 0.24, "giay"], lines: ["CHỦ NGỦ QUÊN", "NÊN TUI TRÔNG", "GIÙM. HẾT RỒI"], look: "Khang trông giùm tận tâm tới mức rửa luôn cái hũ." },
    { at: [-4.36, 1.05, 17.1, "N", 0.3, 0.17, "vang"], lines: ["NỘP BÀI NHÓM", "THỨ SÁU"], look: "Khang dán cho khỏi quên. Còn hai ngày." },
    { at: [-13.67, 1.34, 51.35, "S", 0.36, 0.26, "giay"], lines: ["LỊCH HỌC BÙ:", "SÁNG THỨ BẢY", "PHÒNG B2"], look: "Ghi lại liền, kẻo thứ bảy ngủ quên." },
    { at: [-13.66, 1.04, 51.35, "S", 0.36, 0.26, "vang"], lines: ["HỌC PHÍ ĐÓNG", "TẠI PHÒNG", "ĐÀO TẠO"], look: "Trường không thu học phí qua tin nhắn. Có gì thì lên phòng đào tạo hỏi." },
    { at: [-2.33, 1.75, 8.2, "E", 0.78, 0.4, "cacton"], lines: ["VÁ XE 20K", "BƠM MIỄN PHÍ"], look: "Anh thợ để sẵn cái bơm ngoài cửa, ai cần thì lấy." },
    { at: [-2.265, 1.5, 11.2, "E", 0.52, 0.36, "giay"], lines: ["KHÔNG CÓ AI", "Ở NHÀ ĐÂU", "TUI NÓI THIỆT"], look: "Nét bút còn ướt. Chắc người ta vừa mới không có nhà." },
    { at: [-2.265, 1.66, 13.4, "E", 0.54, 0.38, "hong"], lines: ["NHẬN HÁT ĐÁM", "CƯỚI, ĐÁM GIỖ", "KHÔNG LẤY TIỀN"], look: "Miễn phí mà chưa ai đặt. Chắc người ta nghi lừa đảo." },
    { at: [-2.265, 1.24, 13.42, "E", 0.52, 0.27, "giay"], lines: ["CHUÔNG HƯ", "XIN GÕ CỬA"], look: "Gõ nhẹ thôi, cửa tôn kêu to lắm." },
    { at: [-2.265, 1.5, 15.6, "E", 0.56, 0.3, "vang"], lines: ["NHÀ CÓ EM BÉ", "XIN GÕ NHẸ"], look: "Đi ngang chỗ này thì nói nhỏ lại chút." },
    { at: [-2.28, 1.62, 20.85, "E", 0.52, 0.36, "hong"], lines: ["HỎI MƯỢN TIỀN", "THÌ GẶP MẶT", "NGẠI THÌ THÔI"], look: "Khang dán. Tới giờ có đúng một người gặp mặt hỏi mượn. Là Khang." },
    { at: [2.08, 1.6, 7.9, "W", 0.32, 0.2, "do"], lines: ["BÁNH MÌ: CÒN", "1 Ổ CUỐI CÙNG"], look: "Bảng ép nhựa, bắt vít bốn góc. Ổ cuối cùng mà tính chuyện lâu dài." },
    { at: [2.08, 2.02, 21.5, "W", 0.34, 0.26, "xanh"], lines: ["DẠY KÈM TOÁN", "LỚP 6 TỚI 9", "HỎI NHÀ 21"], look: "Sinh viên năm ba dạy, buổi tối trong tuần." },
    { at: [2.08, 1.12, 21.5, "W", 0.34, 0.28, "giay"], lines: ["MÃ OTP KHÔNG", "ĐƯA CHO AI", "NHA CẢ XÓM"], look: "Kể cả người xưng là nhân viên. Mã đó là chìa khóa nhà mình." },
    // Cuộc chiến anh Rô với anh Si trên tường cuối hẻm
    { at: [-2.33, 2.02, 35.72, "E", 1.15, 0.5, "son"], lines: ["ANH RÔ SỐ 1", "KHỎI CÃI"], look: "Sơn đỏ, chữ bác chủ trọ. Viết từ hồi bác còn leo thang được." },
    { at: [-2.33, 1.5, 35.72, "E", 1.15, 0.44, "phan"], lines: ["SỐ 1 LÀ ANH SI", "CÃI NHA BÁC"], look: "Phấn trắng, chữ Linh. Mưa trôi là viết lại, tới giờ được mười bốn lần." },
    { at: [-2.28, 1.62, 20.2, "E", 0.56, 0.38, "do"], lines: ["COI T1 ĐÁNH", "TỐI NAY 20 GIỜ", "PHÒNG 04"], look: "Khang rủ cả xóm qua coi. Ai qua nhớ đem theo ghế." },
    { at: [1.98, 1.42, 37.3, "S", 0.5, 0.34, "cacton"], lines: ["SÂN HẺM 417", "ĐÁ BÓNG TỚI", "18 GIỜ"], look: "Đá xong nhớ dọn chai nước. Quả bóng để lại cho Abi." },
    { at: [2.32, 0.52, 35.1, "W", 0.46, 0.3, "cacton"], lines: ["NHÀ ABI", "KHÔNG CÓ GIẤU", "DÉP Ở ĐÂY"], look: "Chưa ai hỏi mà nó tự khai." },
  ],

  // Đụng chỗ hết đường ở hai đầu phố và hai đầu bờ kênh
  edge: [
    "Đi nữa là ra khỏi trò chơi thiệt đó. Ở lại đi, trong này còn bánh mì.",
    "Bạn nhìn con đường xa tít. Con đường nhìn lại bạn. Cả hai đều chưa đóng tiền phòng.",
    "Khúc này chưa ai vẽ. Bước qua là rớt xuống nền trắng, lạnh lắm.",
    "Bản đồ ghi: từ đây trở đi có rồng. Thật ra là có công trình, mà nghe rồng cho sang.",
  ],

  // Bị xe quệt trúng ngoài phố. Không ai bị sao hết
  bump: {
    sorry: ["Trời ơi, em có sao không? Anh xin lỗi nha, anh mải nhìn biển số nhà.", "Xin lỗi em! Đứng dậy được không? May là xe chạy chậm.", "Ui, xin lỗi nha! Để anh phủi áo cho. Lần sau anh nhìn kỹ hơn."],
    tip: ["Mình không sao, chỉ thấy sao thôi. Lần sau qua đường ở vạch trắng.", "Nhìn trái, nhìn phải, nhìn trái lần nữa rồi hãy qua.", "Ở vạch qua đường thì xe nào cũng dừng. Đi chỗ đó cho chắc."],
  },

  // Gõ cửa phòng trọ. Đọc lần lượt theo số lần gõ, câu cuối là câu chốt và sẽ lặp lại mãi.
  knock: {
    "01": [
      "Không có ai ở nhà hết.",
      "Đã nói là không có ai mà. Chính người không có ở nhà nói thì bạn phải tin chứ.",
      "Đây là máy trả lời tự động. Bíp. Muốn gặp chủ phòng, gõ một cái. Muốn về, khỏi gõ.",
      "Bạn vừa chọn gặp chủ phòng. Chủ phòng không có nhà. Cảm ơn bạn đã gõ.",
      "Nếu bạn là bác chủ trọ, xin gõ nhẹ và chậm, để tui kịp giấu cái bếp điện.",
      "Cuộc gõ cửa này được ghi âm, để tối tui mở nghe cho phòng có tiếng người.",
      "Tui mới về tới nè. Ủa, nãy giờ có ai gõ cửa kiếm tui hông bạn?",
    ],
    "02": [
      "Vô đi! À khoan, đừng vô, tui đang lấy hơi.",
      "Nhịp đó được đó nha. Gõ tiếp đi, tui vô bài.",
      "Dép ơi sao nỡ bỏ ta, một chiếc bên trái đi xa không về... Rồi, tới khúc bạn gõ.",
      "Bạn gõ lệch nửa nhịp. Không sao, tui hát lệch nguyên bài, bù qua bù lại.",
      "Bác chủ trọ đi ngang hả? Vậy tui chuyển qua hát thầm. Bạn gõ thầm theo tui.",
      "Ai cũng gõ cửa kêu tui nín, có mình bạn gõ cho tui hát. Cảm động quá, tui hát lại từ đầu.",
      "Bạn gõ có nghề lắm. Thứ bảy tui hát đám cưới, bạn đi chung nha. Nhớ đem theo cái cửa.",
    ],
    "03": [
      "Ai đó? Nói tên. Đừng nói tên giả.",
      "Phòng 04 hả? Phòng 04 mấy người? Hai, đúng. Mà kẻ gian cũng biết đếm tới hai.",
      "Tiền điện nhiêu một người? 120 nghìn, đúng. Mà giấy đó dán tủ lạnh, ai vô cũng đọc được.",
      "Vậy hỏi chuyện chỉ hai đứa mình biết. Ờ mà khoan, hai đứa mình đã nói chuyện lần nào đâu.",
      "Gõ lại y như lúc nãy coi. Không giống. Lúc nãy gõ nghe hiền hơn.",
      "Tui mới gọi qua phòng 04 để hỏi cho chắc. Không ai bắt máy. Đáng nghi lắm nha.",
      "Bác chủ trọ nói phòng 04 có đứa hay đi gõ cửa người ta. Khớp. Rồi, tui tin bạn là bạn.",
      "Mà khoan. Nãy giờ bạn quên hỏi ngược lại. Sao bạn biết tui là người phòng 03?",
    ],
  },

  // Nghĩ thầm khi bấm vào đồ vật, mỗi lần bấm một câu theo thứ tự. ganong là lúc bấm "Bắt con gà" và nó chạy mất.
  look: {
    tulanh: [
      "Trong tủ có một trái trứng, nửa trái chanh, và một chỗ trống vừa khít hũ sữa chua.",
      "Mở lần nữa. Vẫn trái trứng đó. Nó cũng đang nhìn bạn.",
      "Lần ba, không có món nào mới. Tủ lạnh chứ đâu phải bảng tin mà vô coi hoài.",
      "Ngăn đá chỉ có đá. Ít ra cũng có một ngăn làm đúng việc của mình.",
      "Trái trứng biến mất rồi. Phòng có hai người, mà bạn thì nãy giờ đứng đây.",
    ],
    guong_xemay: [
      "Vật trong gương ở gần hơn bạn tưởng. Cuối tháng cũng vậy.",
      "Bạn soi nhờ gương xe người ta. Tóc ổn. Chủ xe đứng sau lưng cũng thấy ổn.",
      "Người trong gương trông như sắp có ai nhắn mượn tiền.",
      "Trên yên có dấu chân chó. Con Abi soi trước bạn rồi.",
      "Soi lần thứ năm. Cái xe bắt đầu ngại giùm bạn.",
    ],
    noicom: [
      "Đáy nồi có lớp cháy vàng. Khang nói đó là món, không phải tai nạn.",
      "Nút đang ở chữ Giữ Ấm. Lời hứa duy nhất được giữ trong phòng này.",
      "Trong nồi còn đúng một muỗng cơm. Khang chừa lại để khỏi tới phiên rửa nồi.",
      "Dưới nồi có tờ giấy: \"Bác chủ trọ mà hỏi thì nồi này sinh ra đã vậy.\"",
    ],
    giuong: [
      "Giường của bạn. Nằm xuống là nhớ ra bài chưa làm, ngồi dậy là quên liền.",
      "Khang trở mình ở tầng trên một cái là bạn biết giường này có mấy con ốc lỏng.",
      "Dưới gối có hai chiếc vớ. Hai chiếc không quen nhau.",
      "Năm phút thôi. Cái giường nghe câu này từ đầu năm, chưa tin lần nào.",
    ],
    tivi_quat: [
      "Số 1 là gió. Số 2 là gió. Số 3 là tiếng ồn.",
      "Quạt quay qua Khang năm giây, qua bạn ba giây. Bạn có đếm. Khang nói Khang cũng có đếm.",
      "Khang dặn đừng tắt quạt bằng ngón chân. Dặn xong Khang tắt quạt bằng ngón chân.",
      "Quạt kêu cót két. Khang nói tắt đi là khó ngủ, không phải vì nóng, mà vì nhớ.",
    ],
    tuquanao: [
      "Bên trái là đồ sạch, bên phải là đồ dơ, ở giữa là đồ còn thương lượng.",
      "Mở tủ ra, đồ ào xuống chào bạn. Đóng lại, coi như chưa ai thấy ai.",
      "Áo đẹp mẹ dặn để dành dịp quan trọng. Tới giờ dịp quan trọng nhất là hết đồ sạch.",
      "Dưới đáy tủ có bốn chiếc dép, toàn bên phải. Tụi nó đang chờ tin.",
    ],
    thungrac: [
      "Thùng rác. Bạn là người đầu tiên bấm vô coi. Nó hơi xúc động.",
      "Có một xấp tờ rơi việc nhẹ lương cao. Cuối cùng tụi nó cũng tìm được đúng chỗ làm.",
      "Có cái hộp ghi THU HỘ 99K. Khang bỏ cái hộp, giữ cục gạch lại chặn cửa.",
      "Con mèo mướp trên tường nhìn xuống. Ý nó là chỗ này có chủ rồi.",
      "Ngó thùng rác lần thứ năm. Đằng kia có hai người đang hỏi nhau bạn ở phòng nào.",
    ],
    bonnuoc: [
      "Nước từ bồn này xuống tới vòi thì xà bông trên tay cũng vừa khô.",
      "Bác chủ trọ nói bồn này xài thêm mười năm nữa. Bác nói câu đó từ mười năm trước.",
      "Bồn ở trên mái, bạn ở dưới hẻm, mà cũng ráng bấm cho được. Có chí.",
    ],
    lich: [
      "Ngày 15 tháng nào cũng ghi: Khang trả 20K. Ghi riết thành ngày lễ.",
      "Ô thứ bảy ghi \"học bài\". Ô chủ nhật ghi \"học bài (thiệt)\".",
      "Đầu tháng ghi cơm sườn. Giữa tháng ghi cơm trứng. Cuối tháng ghi: nước lọc, nhai kỹ.",
      "Tuần thi bị ai đó dán giấy che lại. Tuần thi vẫn tới.",
      "9 giờ tối khoanh đỏ ba vòng. Trễ thầy còn năn nỉ được, trễ mẹ thì thôi.",
    ],
    laptop: [
      "Bài tập nhóm 3. Nhóm có năm người. Tài liệu có một người đang mở.",
      "Bài có 41 lượt sửa. 40 lượt là đổi phông chữ.",
      "Khang mượn máy tra \"nấu mì có cần canh không\". Ngay sau đó tra \"mùi khét bao lâu thì hết\".",
      "Cửa sổ nhảy ra: máy bạn nhiễm 1.024 con vi rút, gọi ngay! Đếm giỏi vậy sao không đi dạy toán.",
      "Con trỏ vẫn nhấp nháy ở câu đầu tiên. Nó kiên nhẫn hơn thầy nhiều.",
    ],
    banhoc: [
      "Bốn cuốn giáo trình. Cuốn trên cùng để kê ly, ba cuốn dưới để kê cuốn trên cùng.",
      "Trong hộc có bút hết mực, bút sắp hết mực, và nắp của cây bút Khang đang mượn.",
      "Hũ muối mè của mẹ đứng canh góc bàn. Nó thấy hết, mà nó không méc.",
    ],
    loa_quan: [
      "Cái loa báo tiền. Cả quán có mình nó nói chuyện tiền mà không ai giận.",
      "Loa không có mắt, nên chưa tấm hình chuyển khoản giả nào qua mặt được nó.",
      "Bạn kêu thử \"ting ting\". Cái loa im. Nó không hùa theo người chưa trả tiền.",
      "Có bữa nó đọc: \"Quán đã nhận hai nghìn rưỡi.\" Đọc to, đọc rõ, cho khách kịp suy nghĩ lại.",
      "Chị Vy lau cái loa kỹ hơn lau ly. Nhân viên duy nhất chưa đi trễ bữa nào.",
    ],
    xeom: [
      "Chú hỏi đi đâu. Bạn nói qua bên kia đường. Chú tính: mười lăm nghìn, vì phải vòng lại chỗ quay đầu.",
      "Chú nói hồi trẻ chú chạy nhanh nhất phố. Bây giờ phố chạy nhanh hơn chú.",
      "Có người nhắn tin kêu chú chuyển tiền giữ khách. Chú nhắn lại: khách thì ra đây leo lên xe, giữ bằng tay.",
      "Chú chỉ cái nón dư: để dành cho khách. Khách cuối cùng đội nó là chú, bữa mưa.",
    ],
    cauca: [
      "Chú câu từ sáng. Cá chưa cắn, mà ba tin nhắn trúng thưởng đã cắn chú rồi.",
      "Bạn hỏi câu được gì chưa. Chú nói được yên tĩnh, tới khi bạn hỏi.",
      "Trong xô có một chiếc dép bên trái. Chú nói chiếc này câu được hồi sáng. Khang chắc đang tìm.",
      "Chú nói cá dưới này khôn lắm. Thấy mồi ngon quá là nó bơi đi, nó nói cái gì ngon quá thì coi chừng.",
    ],
    kenh: [
      "Lục bình trôi chậm hơn hạn nộp bài của bạn. Nhìn mà thèm.",
      "Bạn thấy bóng mình dưới nước. Nó cũng đang chờ cuối tháng.",
      "Có con đò chở dưa đi ngang. Người chèo vẫy tay. Bạn vẫy lại. Hai người lạ, không ai xin mã gì hết.",
    ],
    xebuyt: [
      "Bảng ghi: chuyến kế tiếp trong ít phút nữa. Bảng này in từ năm ngoái.",
      "Tuyến 417 đi vòng quanh rồi về lại chỗ cũ. Giống ngày đầu tuần của bạn.",
      "Có người dán số điện thoại nhận cọc giữ ghế xe buýt. Ghế xe buýt mà cũng cọc thì đứng cho khỏe.",
    ],
    hutieu: [
      "Nồi nước lèo sôi lục bục. Bụng bạn cũng lục bục, hai bên nói chuyện hợp lắm.",
      "Chủ quán đi đâu mất, để lại tờ giấy: ăn trước trả sau, tui tin người, mà tui có nhớ mặt.",
      "Bạn hít một hơi. Hít thì chưa ai tính tiền.",
    ],
    cayphuong: [
      "Trên thân cây có khắc: K yêu T, T yêu ngủ. Môn này ai cũng rớt.",
      "Cây này nghe trộm hơn hai mươi mùa thi. Nó biết đáp án mà nó không nói.",
      "Gốc cây có dán tờ rao làm bài hộ, bao đậu. Người dán viết sai chính tả chữ đậu.",
    ],
    banthogoc: [
      "Sáng nào chị Vy cũng để một ly ở đây trước khi mở cửa. Ly này không cần đợi loa kêu.",
      "Bạn khẽ cúi đầu chào. Quán đổi khách mỗi ngày, chỉ góc này là ngồi lâu nhất.",
      "Hai ngọn đèn đỏ, một cái lư nhỏ. Con Abi đi ngang cũng bước nhẹ lại.",
    ],
    xe_banhmi: [
      "Cô bán xong ổ cuối cùng. Cô thò tay xuống ngăn dưới, lấy lên một ổ cuối cùng.",
      "Bảng ghi BÁNH MÌ NÓNG. Chữ NÓNG viết lớn nhất, vì nó nguội trước nhất.",
      "Bạn hỏi bánh nóng thiệt không cô. Cô nói: \"Bánh thì ấm. Con hỏi nữa là tới cô nóng.\"",
      "Con Abi ngồi cạnh xe từ sáng. Cô trả công canh xe bằng chả. Nó canh miếng chả rất kỹ.",
    ],
    ganong: [
      "Hụt. Nó né đúng lúc. Chuyện đúng giờ duy nhất nó làm được từ đầu năm.",
      "Bạn hỏi nó mấy giờ rồi. Nó bỏ chạy. Nghề nào cũng có câu không nên hỏi.",
      "Hụt nữa. Con gà liếc bạn như liếc người còn đặt báo thức bằng điện thoại.",
      "Bạn chụp được một cọng lông và một cái nhìn khinh.",
      "Phòng 02 khen con gà này hát hay. Con gà chưa nói gì về phòng 02.",
      "Nó chạy ra xa rồi ngoái lại. Sáng mai sẽ có một đứa dậy sớm. Không phải bạn.",
    ],
  },

  // Giẫm vỏ chuối, té ngửa. who: null là nghĩ thầm, không thì là người trong xóm nói. Đọc theo thứ tự.
  slip: [
    { who: null, text: "Tin nhắn nào bạn cũng kiểm tra rất kỹ. Mặt đường thì chưa." },
    { who: "quan", text: "Mình ghi nhận một vụ té. Nguyên nhân: chuối. Kiến nghị: bạn đứng dậy." },
    { who: null, text: "Tỉ số hiện tại: vỏ chuối 3, bạn 0." },
    { who: "khang", text: "Khoan đứng dậy! Sẵn nằm đó, ngó giùm tui dưới gầm xe có chiếc dép nào hông." },
    { who: "co", text: "Cô bán bánh mì chứ đâu có bán chuối. Con đừng có nhìn cô." },
    { who: null, text: "Nằm đây mới thấy hẻm mình nhiều dây điện thiệt." },
    { who: "bac", text: "Chuối đó bác để cho con gà ăn. Thôi, con dùng rồi thì thôi." },
    { who: "linh", text: "Ê đẹp! Té lại cái nữa đi mày, hồi nãy tao chưa kịp giơ máy lên." },
    { who: "vy", text: "Em có sao không? Không sao thì đứng dậy, khách đang nhìn." },
    { who: null, text: "Con Abi đi tới, ngửi bạn, rồi tha đi một chiếc dép. Chiếc bên trái." },
    { who: "khang", text: "Ông/bà té hả? Nghe cái bịch, tui tưởng cái nồi cơm." },
    { who: null, text: "Bạn đứng dậy, phủi quần, nhìn quanh. Cả hẻm cùng quay mặt đi, rất lịch sự." },
  ],

  // Đá văng ghế, dép, lon hoặc trái bóng. Câu nào cũng hợp với cả bốn món.
  kick: [
    { who: "khang", text: "Ông/bà giận gì nó vậy? Nó có mượn tiền ông/bà bao giờ đâu." },
    { who: "quan", text: "Mình xin ghi: một vật thể, bay thấp, hạ cánh an toàn, trễ hai giây." },
    { who: null, text: "Phòng 03 nói vọng ra: \"Cái gì vừa bay đó? Tui không có đặt!\"" },
    { who: "linh", text: "Vô! Vô rồi! Mà vô nhà người ta." },
    { who: "bac", text: "Nhẹ chân thôi con. Cái đó lớn tuổi hơn con đó." },
    { who: "co", text: "Chân khỏe dữ con. Lại đẩy phụ cô cái xe bánh mì cái coi." },
    { who: null, text: "Con Abi nhìn theo đường bay, gật gù. Dân trong nghề mà." },
    { who: "khang", text: "Bác chủ trọ có hỏi thì mình nói là gió nha. Tui làm chứng." },
    { who: "vy", text: "Em tiễn nó ra thì em mời nó vô lại giúp chị." },
    { who: "quan", text: "Cái này là tài sản chung. Bạn vừa cho nó đi công tác." },
    { who: "bac", text: "Hẻm mình không có sân banh đâu con. Mà cú đó thì bác công nhận." },
    { who: null, text: "Bạn nói nhỏ câu xin lỗi. May mà không ai thấy. Linh thấy." },
  ],

  // Giẫm con vịt cao su trong phòng, nghĩ thầm. Câu cuối là câu chốt.
  duck: [
    "Chíp.",
    "Chíp. Bạn với con vịt đều biết là vịt đâu có kêu như vậy.",
    "Bạn nhấc chân lên. Nó phồng lại, nhìn bạn, không trách. Vậy còn nặng nề hơn.",
    "Chíp chíp! Bác chủ trọ hỏi vọng qua: \"Gà bác bữa nay khan tiếng hả?\"",
    "Con Abi nghe chíp thì chạy tới. Thấy là vịt giả, nó đi về, mặt thất vọng về bạn.",
    "Phòng 02 mở hé cửa sổ: \"Ai bắt nốt đó hay vậy? Giữ nguyên nha!\"",
    "Chíp. Lần này nó kêu trước khi bạn giẫm.",
  ],

  // Vuốt con Abi, mỗi lần một câu theo thứ tự.
  dog: [
    "Abi nằm ngửa, chìa bụng. Thủ tục kết bạn vậy là xong, khỏi cần mã xác nhận.",
    "Abi nhìn chân trái bạn trước, rồi mới nhìn tới mặt bạn.",
    "Bạn hỏi nó dép của Khang đâu. Nó nhìn ra xa như người nhớ quê.",
    "Bạn ném khúc cây cho nó chạy theo nhặt. Nó nhìn khúc cây, rồi nhìn bạn: đi đi.",
    "Nó liếm tay bạn. Tay bạn có mùi bánh mì. Tình cảm này cần xác minh thêm.",
    "Bạn dặn: \"Thấy người lạ thì sủa nghe chưa.\" Nó suy nghĩ, rồi sủa bạn.",
    "Abi ngáp. Trong miệng nó có một khúc quai dép.",
    "Abi bắt tay bạn, rồi bắt tay thêm lần nữa. Kiểu này là sắp nhờ vả gì đây.",
    "Abi dắt bạn đi ba bước, sực nhớ đó là chỗ giấu đồ, bèn dắt bạn quay lại.",
    "Bạn kể nó nghe chuyện tiền bạc tháng này. Nó ngủ từ khúc mở bài.",
    "Bạn gãi đúng chỗ ngứa. Chân sau nó đạp như đang đạp xe đi học trễ.",
    "Abi dụi đầu vô chân bạn. Nó đang xin lỗi trước cho chuyện lát nữa.",
    "Abi tha tới cho bạn một chiếc dép. Dép người khác. Quà mà, ai lại hỏi nguồn gốc.",
    "Từ nay Abi coi bạn là người nhà. Người nhà thì tự lo cơm, đừng nhìn nó.",
  ],

  // Con gà trống gáy bất chợt, nghĩ thầm.
  rooster: [
    "Khang hé cửa, tay cầm bàn chải: \"Sáng rồi hả?\" Không ai nỡ trả lời.",
    "Phòng 01 nói vọng ra: \"Không có ai ở nhà để thức đâu!\"",
    "Nó gáy thêm một tiếng nữa, nhỏ hơn. Chắc là đính chính.",
    "Bác chủ trọ bênh: \"Nó gáy sớm cho ngày mai đó. Tụi con chỉ biết hôm nay.\"",
    "Phòng 03 mở hé cửa: \"Nghe thì giống gà. Mà ai xác nhận được là gà?\"",
    "Quân gửi công văn: đề nghị gà gáy trong giờ hành chính, trừ trưa thứ bảy.",
    "Ò ó o! Cả xóm nhìn đồng hồ, nhìn con gà, rồi ai làm việc nấy.",
    "Sáng nay nó gáy đúng giờ, được đúng một lần. Cả xóm trễ học vì không ai tin.",
  ],

  // Danh hiệu, hiện lúc vừa đạt và ở trang Danh hiệu. when là mốc, mỗi mốc một danh hiệu.
  titles: [
    { id: "hoi_nguoc", name: "Phóng Viên Đêm Khuya", text: "Phỏng vấn kẻ giả công an tới lúc hắn cúp máy. Bài báo chưa đăng, pin còn hai phần trăm.", when: "hoi_nguoc" },
    { id: "doc_vi", name: "Con Mắt Hẻm 417", text: "Xếp đúng ô cả ba vụ. Bác chủ trọ nhờ bạn coi giùm hóa đơn nước.", when: "doc_vi" },
    { id: "hoc_1", name: "Có Mặt", text: "Đi học buổi đầu tiên. Thầy điểm danh, bạn dạ to nhất lớp.", when: "hoc_1" },
    { id: "hoc_20", name: "Người Giữ Ghế", text: "Hai mươi buổi ngồi đúng một chỗ. Cái ghế bắt đầu in dấu.", when: "hoc_20" },
    { id: "te_1", name: "Nghiệm Thu Mặt Đường", text: "Kiểm tra mặt đường bằng nguyên cái lưng. Mặt đường đạt.", when: "te_1" },
    { id: "te_5", name: "Té Có Nghề", text: "Năm lần té, chưa lần nào rớt điện thoại. Người thì kệ người.", when: "te_5" },
    { id: "da_20", name: "Nỗi Sợ Của Đồ Nhựa", text: "Đá văng 20 món. Ghế trong hẻm bắt đầu đứng nép vô tường.", when: "da_20" },
    { id: "vuot_cho_20", name: "Người Nhà Của Abi", text: "Vuốt ve 20 lần. Nó vẫn lấy dép của bạn, nhưng lấy sau cùng.", when: "vuot_cho_20" },
    { id: "abi_du_mon", name: "Huấn Luyện Viên Hẻm 417", text: "Abi làm đủ sáu trò cho bạn coi. Hoặc bạn làm đủ sáu lần khán giả cho nó.", when: "abi_du_mon" },
    { id: "go_cua_het", name: "Tiếp Thị Không Bán Gì", text: "Gõ hết cửa trong xóm mà không bán món nào. Ai cũng thấy đáng nghi hơn.", when: "go_cua_het" },
    { id: "vit_10", name: "Vịt Xin Nghỉ Phép", text: "Giẫm mười lần, con vịt nộp đơn xin nghỉ. Quân duyệt trong năm phút. Đơn của Quân thì chưa.", when: "vit_10" },
    { id: "pha_sai_3", name: "Nhà Phát Minh Đồ Uống", text: "Pha sai ba ly. Chị Vy đổ hai ly. Ly còn lại chị đang hỏi công thức.", when: "pha_sai_3" },
    { id: "dua_ly_khong_tien", name: "Mạnh Thường Quân Cà Phê", text: "Đưa ly khi loa chưa kêu. Khách rất cảm động. Chị Vy thì không.", when: "dua_ly_khong_tien" },
    { id: "bi_lua_3", name: "Lì Hơn Kẻ Gian", text: "Bị gạt ba lần, ba lần vẫn dậy đi học. Tụi nó làm gì có nghị lực đó.", when: "bi_lua_3" },
    { id: "dung_ca_ba", name: "Ba Vụ Trúng Ba", text: "Một tuần ba người nhắn, đoán trúng cả ba. Kẻ gian xin nghỉ một buổi để học lại.", when: "dung_ca_ba" },
    { id: "khong_bi_lua", name: "Kẻ Phá Doanh Số", text: "Không dính vụ nào. Có một tên lừa đảo vì bạn mà mất thưởng Tết.", when: "khong_bi_lua" },
    { id: "nghi_oan_3", name: "Phó Phòng 03", text: "Nghi oan ba người tốt. Phòng 03 thấy hợp tính, mời bạn về làm phó.", when: "nghi_oan_3" },
    { id: "xac_minh_ca_me", name: "Con Ai Mà Kỹ Dữ", text: "Xác minh luôn cả mẹ. Mẹ giận năm giây, rồi khoe hàng xóm năm ngày.", when: "xac_minh_ca_me" },
    { id: "ca_khia_5", name: "Khách Hàng Khó Chiều", text: "Cà khịa nhiều tới mức kẻ gian lưu số bạn lại, để né.", when: "ca_khia_5" },
    { id: "het_tien", name: "Ví Siêu Nhẹ", text: "Số dư về 0. Kẻ gian gọi tới, nghe xong hoàn cảnh thì ngỏ ý cho bạn mượn.", when: "het_tien" },
    { id: "giau_nhat", name: "Nhà Đầu Tư Của Khang", text: "Khang nghe tin bạn khá giả, xin nâng hạn mức từ 20K lên 200K. Mai trả.", when: "giau_nhat" },
    { id: "doc_het_bien", name: "Độc Giả Của Bức Tường", text: "Đọc hết giấy dán trong hẻm, không sót chữ nào. Giáo trình thì còn nguyên bọc.", when: "doc_het_bien" },
    { id: "khong_noi_voi_ai", name: "Học Trò Phòng 01", text: "Không nói với ai câu nào. Phòng 01 rất ngưỡng mộ mà không tiện ra nói.", when: "khong_noi_voi_ai" },
    { id: "noi_voi_moi_nguoi", name: "Đi Mua Mì Mất Ba Tiếng", text: "Gặp ai cũng đứng lại nói chuyện. Về tới phòng thì nước nguội, Khang ngủ, mì quên mua.", when: "noi_voi_moi_nguoi" },
    { id: "bam_nguon_lien_tuc", name: "Ngón Tay Không Yên", text: "Bấm nút nguồn liên tục. Cái điện thoại tưởng nó là công tắc đèn.", when: "bam_nguon_lien_tuc" },
    { id: "ban_7", name: "Số 7 Của Hẻm", text: "Ghi bảy bàn. Bác chủ trọ nhảy lên ăn mừng, giờ còn đang nhờ người đỡ xuống.", when: "ban_7" },
    { id: "ban_10", name: "Số 10 Của Hẻm", text: "Ghi mười bàn. Linh đòi treo áo của bạn lên dây phơi, vĩnh viễn. Bạn có đúng hai cái áo.", when: "ban_10" },
    { id: "xe_1", name: "Trái, Phải, Rồi Trái", text: "Bị xe quệt một cái té lăn vô lề. Từ nay qua đường nhìn đủ ba lần.", when: "xe_1" },
    { id: "gau_1", name: "Tay Gắp Vàng", text: "Gắp được thú bông. Tính ra mỗi con bằng ba tô hủ tiếu, mà vui hơn.", when: "gau_1" },
    { id: "an_8", name: "Nhà Phê Bình Ẩm Thực", text: "Ăn thử tám món quanh xóm. Nhận xét chung: ngon.", when: "an_8" },
    { id: "ma_cu", name: "Người Nhớ Mật Mã Cũ", text: "Lên lên xuống xuống trái phải trái phải. Con gà tưởng bạn là mẹ nó.", when: "ma_cu" },
  ],

  // Trò đùa kéo dài chín tháng: mỗi tháng một câu, nói lần đầu gặp người đó trong tháng. Số ở đây là tháng thứ mấy của năm học: 1 là tháng 9, 5 là tháng 1 giáp Tết, 8 và 9 là mùa thi.
  gag: [
    {
      id: "no20k", ai: "khang",
      months: {
        1: "Cho tui mượn 20K nha, mai trả. Tui nói mai là mai.",
        2: "Vụ 20K hả? Tui nói mai trả mà. Bữa nay là hôm nay, đâu phải mai.",
        3: "Cho mượn thêm 10K nữa cho chẵn 30. Số lẻ khó nhớ, tui lo cho ông/bà thôi.",
        4: "Tui tính rồi: nợ 30K, tui nấu mì cho ông/bà hai lần, công mỗi lần 15K. Vậy là huề.",
        5: "Tết tui lì xì ông/bà 10K. Mà tui chưa có tiền, nên ông/bà cứ ghi là tui nợ 10K tiền lì xì nha.",
        6: "Tui lập sổ nợ đàng hoàng rồi. Mua cuốn sổ hết 12K, chia đôi, ông/bà thiếu tui 6K.",
        7: "Cộng lại hết thì giờ ông/bà nợ tui 16K. Tui cũng sốc. Thôi từ từ trả, tui hông hối.",
        8: "Ông/bà có 16K chưa? Tui hông có đòi. Tại mai tui cần. Mai thiệt á.",
        9: "Nè, 20K, đúng tờ hồi tháng đầu. Tui có xài đâu. Còn nợ thì còn cớ kiếm ông/bà nói chuyện.",
      },
    },
    {
      id: "dep-trai", ai: "bac",
      months: {
        1: "Con mất dép hả? Chiếc trái phải không? Con Abi nó chỉ lấy chiếc trái. Nó làm việc có nguyên tắc.",
        2: "Xóm mình mất bốn chiếc trái rồi. Bác ra tiệm hỏi mua lẻ một chiếc, người ta tưởng bác giỡn.",
        3: "Bác rình cả đêm để bắt quả tang con Abi. Sáng ra mất luôn chiếc bác đang mang.",
        4: "Xóm bên qua khiếu nại rồi con. Con Abi nó mở thêm chi nhánh.",
        5: "Tết, bác để cục xương lên chiếc dép dụ nó bỏ tật. Nó lấy cục xương. Rồi nó lấy luôn cái dĩa.",
        6: "Giờ ra chợ thấy ai mang dép hai màu là bác chào liền. Người hẻm mình chớ ai.",
        7: "Hồi sáng có người lạ vô dán tờ rơi cho vay. Mang dép đủ đôi. Cả xóm nhìn ra liền.",
        8: "Bác tìm được kho của nó rồi, sau thùng rác. Mười bảy chiếc trái, xếp ngay ngắn. Bác giận mà bác nể.",
        9: "Có mấy chiếc của tụi nhỏ dọn đi năm trước, nó còn giữ. Chắc nó tưởng giữ dép thì người ta phải về lấy.",
      },
    },
    {
      id: "o-cuoi-cung", ai: "co",
      months: {
        1: "Con hên dữ, còn đúng ổ cuối cùng nè.",
        2: "Ổ cuối cùng đó con. Bữa qua cũng ổ cuối hả? Ổ đó là cuối của bữa qua, cô đâu có nói lộn.",
        3: "Con đếm trong tủ còn chín ổ hả? Ừ. Chín ổ cuối cùng.",
        4: "Ổ này mới là cuối thiệt. Mấy ổ trước cô nói vậy cho có không khí.",
        5: "Ổ cuối cùng của năm cũ nè con. Qua năm ghé, cô để dành ổ cuối cùng của năm mới.",
        6: "Bạn con cũng vừa mua ổ cuối cùng xong. Hai ổ cuối khác nhau, tụi con đừng đem ra so.",
        7: "Hồi sáng có người hỏi mua ổ đầu tiên. Cô đứng hình luôn. Hồi giờ cô đâu có bán ổ đó.",
        8: "Mùa thi cô để con ổ áp chót. Ăn ổ cuối rồi lỡ con đứng chót lớp, cô mang tiếng.",
        9: "Nay hết sớm thiệt con. Còn một ổ, năm người hỏi cô nói hết rồi. Ổ cuối cùng của con đó, lần này thiệt.",
      },
    },
    {
      id: "don-xin-nghi", ai: "quan",
      months: {
        1: "Thông báo số 1: chào bạn. Thông báo số 2: thay cho thông báo số 1, chào bạn nhé.",
        2: "Căn cứ tiếng bụng reo lúc 11 giờ, mình quyết định đi ăn trưa. Có hiệu lực từ lúc ký.",
        3: "Mình viết đơn xin nghỉ một buổi, gửi lớp trưởng. Lớp trưởng là mình. Mình chưa duyệt.",
        4: "Đơn nghỉ của mình bị trả lại vì thiếu chữ ký. Chữ ký còn thiếu là của mình.",
        5: "Kính gửi bạn: năm mới vui vẻ. Nơi nhận: như trên. Lưu: trong lòng.",
        6: "Mình họp để giải quyết cái đơn nghỉ. Thành phần gồm mình. Ý kiến chia làm hai phe.",
        7: "Mình đã khiếu nại chính mình về cái đơn. Mình hẹn mình trả lời trong 15 ngày làm việc.",
        8: "Đơn nghỉ hồi tháng mười một được duyệt rồi bạn. Nhưng đang mùa thi nên mình vừa thu hồi.",
        9: "Quyết định: công nhận bạn là bạn thân của mình, không thời hạn. Mình ký rồi, còn chừa chỗ cho bạn.",
      },
    },
    {
      id: "me-sau-lung", ai: "linh",
      months: {
        1: "Tao ăn bánh tráng mà cứ phải nhìn sau lưng. Từ lớp 11 tới giờ, mẹ mày chưa ra khỏi đầu tao.",
        2: "Nãy có cô kia đứng ngay sau lưng, tao nuốt nguyên cuốn bánh tráng. Hóa ra cổ hỏi đường.",
        3: "Giờ tao toàn ngồi dựa lưng vô tường mà ăn. Vậy mà vẫn thấy ớn. Mẹ mày có quen ai xây tường không?",
        4: "Mẹ mày gọi hỏi tao ăn gì. Miệng đang đầy bánh tráng, tao khai là cơm. Mẹ mày nói: cơm gì nhai giòn dữ.",
        5: "Tết tao qua nhà mày chơi, mẹ mày bưng ra một dĩa bánh tráng rồi ngồi nhìn. Tao chưa ăn mà đã khai hết.",
        6: "Tao kể vụ lớp 11 cho con mèo nghe. Nó nhìn ra sau lưng tao. Tao chạy một mạch xuống đường.",
        7: "Bữa qua tao ăn bánh tráng một mình, không ai bắt. Tự nhiên thấy dở.",
        8: "Hỏi giùm tao mẹ mày ăn cay cỡ nào. Hỏi khéo nha, nói là bạn hỏi. Đừng nói bạn nào.",
        9: "Mẹ mày gửi tao bịch bánh tráng, dán tờ giấy: an di con, khoi tron nua. Tao khóc. Tại ớt.",
      },
    },
    {
      id: "goi-hinh", ai: "me",
      months: {
        1: "Mẹ gọi có hình nè. Con thấy mẹ chưa? Thấy cái quạt trần hả? Ừ, mẹ ngồi ngay dưới cái quạt đó.",
        2: "Nay mẹ rút kinh nghiệm, xoay máy lại rồi. Thấy gì chưa con? Đó là cái lịch. Mẹ ở bên trái cái lịch.",
        3: "Hàng xóm dặn mẹ cầm máy ngang. Mẹ cầm ngang rồi nè, mà sao con nằm xuống theo mẹ?",
        4: "Nãy giờ con im re, mẹ áp máy vô tai mà không nghe. Con thấy lỗ tai mẹ rõ không?",
        5: "Thôi Tết này khỏi gọi hình. Con về cho mẹ coi nguyên con.",
        6: "Con cười gì? Mẹ có hai cái tai mèo hả? Bấm trúng cái gì rồi. Kệ, mẹ đang nói chuyện nghiêm túc.",
        7: "Nãy mẹ bấm lộn qua bác chủ trọ. Hai bên coi trần nhà của nhau nửa tiếng, nói chuyện vui lắm con.",
        8: "Con thi thì khỏi mở hình. Mẹ nghe giọng là thấy quầng mắt rồi.",
        9: "Lần này thấy mẹ rõ chưa? Mẹ tập cả năm đó. Rồi, giờ con ngồi yên, để mẹ nhìn con chút.",
      },
    },
    {
      id: "wifi-quan", ai: "vy",
      months: {
        1: "Mật khẩu wifi là goimonroimoihoi. Viết liền, không dấu. Khách hỏi thì em đọc chậm.",
        2: "Chị đổi rồi. Bàn số hai năm người chung một ly từ sáng. Giờ là motnguoimotly.",
        3: "Có người đứng ngoài hẻm xài ké mạng. Chị đổi thành thayemroido. Hôm sau người đó vô gọi hai ly.",
        4: "Khang xin mật khẩu lần thứ sáu. Chị đổi thành khangtratienchi. Em ấy gõ xong ngồi im một lúc.",
        5: "Gần Tết chị đổi thành venhadi. Khách hỏi, chị đọc, khách đứng dậy tính tiền.",
        6: "Có người đoán trúng mật khẩu ba lần. Chị đổi thành doantiepdi. Người đó cũng đoán trúng.",
        7: "Tuần này mật khẩu dài 41 ký tự. Quân xin, chị đưa nguyên tờ giấy. Quân khen trình bày rõ ràng.",
        8: "Mùa thi, mật khẩu là hocbaichua. Cả quán vô được mạng mà không ai dám mở phim.",
        9: "Mật khẩu từ nay là tên em, chị không đổi nữa. Em có nghỉ làm thì cái máy nhớ, chứ không phải chị nhớ.",
      },
    },
    {
      // Trò thứ hai của bác: ra ở lần gặp thứ hai trong tháng
      id: "ga-gay", ai: "bac",
      months: {
        1: "Con gà nhà bác gáy đúng giờ lắm. Mà đúng giờ của nước nào thì bác chưa biết.",
        2: "Hồi hôm nó gáy lúc 2 giờ. Bác tưởng sáng, quét xong cả cái hẻm rồi mới coi đồng hồ.",
        3: "Bác treo cái đồng hồ trước chuồng cho nó coi. Nó mổ một hồi, giờ hai đứa sai giờ y như nhau.",
        4: "Thằng Khang chơi game tới lúc gà gáy mới ngủ. Con gà thấy đèn Khang tắt mới gáy. Hai đứa chờ nhau.",
        5: "Giao thừa cả xóm chờ nó gáy một tiếng lấy hên. Nó ngủ. Bữa sau nó gáy bù, tính luôn tiền lời.",
        6: "Có người trả bác 300 nghìn mua nó. Bác chưa kịp nói thì nó gáy. Người ta xin rút lời.",
        7: "Dạo này nó gáy buổi tối. Bác không có kêu. Chắc nó cũng đi làm thêm như tụi con.",
        8: "Mùa thi, bác trùm mền lên chuồng cho tụi con học. Nó gáy trong mền, nghe tội dữ lắm.",
        9: "Bác canh cả năm mới hiểu. Nó đâu có gáy sai. Tối nào 9 giờ mẹ con gọi là nó gáy, sợ con ngủ quên.",
      },
    },
  ],

  // Nói chơi khi gặp trong xóm, trộn chung với các câu có sẵn trong content.js.
  small: {
    linh: [
      "Ly trà đá này tao châm nước mười một lần rồi. Giờ nó là nước lọc có ký ức về trà.",
      "Tao ghét nhất mấy đứa nhắn chữ Ê rồi im luôn. Mà khoan, hồi sáng tao nhắn mày chữ gì ta?",
      "Có đứa xưng bạn cấp 3 hỏi mượn 2 triệu. Tao hỏi cô chủ nhiệm tên gì. Nó nghĩ mười phút rồi nói: cô giáo.",
      "Con mèo tao đẻ trong tủ áo. Giờ tao muốn mặc áo phải xin phép năm đứa nhỏ.",
      "Tao không nhiều chuyện đâu. Tao chỉ biết chuyện cả xóm theo đúng thứ tự thời gian.",
      "Hôm nay tao tiết kiệm được 15 nghìn. Tao tự thưởng món 40 nghìn cho có động lực.",
      "Tao xem bói ba nghìn. Thầy nói tao sắp tốn tiền. Tao trả ba nghìn. Hay dữ.",
      "Trả lời thiệt lòng nha, tóc tao mới cắt coi được không? Rồi, mày nghĩ lâu vậy là tao hiểu.",
      "Quảng cáo ghi ngồi nhà kiếm 30 triệu một tháng. Tao ngồi nhà ba tháng rồi, có thấy ai trả đâu.",
      "Con mèo giận, quay lưng với tao ba ngày. Tao xin lỗi xong mới nhớ ra nó là đứa cắn tao.",
      "Cái quạt mini này sạc sáu tiếng, chạy mười phút. Y chang tao.",
      "Tao mua cuốn sổ ghi mục tiêu. Mục tiêu đầu tiên giờ là kiếm lại cuốn sổ.",
      "Phòng tao nhỏ tới mức con mèo muốn vươn vai là tao phải mở cửa.",
      "Tao với mày chơi từ cấp 3 mà chưa bữa nào huề tiền nước. Vậy mới bền.",
      "Hai chồng gạch cuối hẻm là khung thành á. Ghi thử vài bàn đi, cả xóm ra coi liền.",
    ],
    khang: [
      "Phòng mình có mùi gì á. Tui ngửi từng góc rồi. Kết luận là tui.",
      "Mì hai gói nấu chung là một bữa, nấu riêng là hai bữa. Toán cao cấp tui xài có vậy thôi.",
      "Có người gọi nói tui nợ cước ba triệu. Tui kể khổ lại. Nửa tiếng sau nó cúp máy trước.",
      "Tui hông có mê game. Tui chỉ đang có trách nhiệm với bốn người tui chưa gặp bao giờ.",
      "Áo này tui mới mặc có một lần. Tại lần đó kéo dài bốn ngày kkk.",
      "Tui đặt báo thức 6 giờ, 6 giờ 5, 6 giờ 10. Cả dãy trọ dậy hết, trừ tui.",
      "Cái trứng trong tủ lạnh là của chung nha. Nó ở đó từ trước khi hai đứa mình dọn vô.",
      "Tui giặt đồ rồi nha. Mới ngâm thôi, từ thứ ba. Áo nó cũng cần thời gian suy nghĩ.",
      "Tui học online quên tắt mic. Cả lớp nghe tui ăn mì. Thầy hỏi vị gì mà nghe ngon vậy.",
      "Cái quạt quay qua tui ba giây, qua ông/bà năm giây. Tui hông nói gì hết. Tui chỉ đếm.",
      "Đừng đụng sợi dây sạc đó. Nó chỉ vô điện ở đúng một góc, và mình phải nín thở.",
      "Nếu bác chủ trọ hỏi cái nồi, ông/bà cứ nhìn đi chỗ khác. Nhìn tui là lộ.",
      "Tui mới quét phòng. Được ba cái muỗng với một chiếc vớ hông phải của tui, cũng hông phải của ông/bà.",
      "Ông/bà đừng mở cái hộp trên bàn. Hồi thứ hai nó là cơm. Giờ tui hông dám chắc.",
      "Tui hứa ngủ sớm chớ gì. Sáng sớm cũng là sớm kkk.",
      "Áo T1 hàng chợ đêm nè. Mặc vô tay nhanh hơn liền. Còn thua là tại mạng.",
      "Bác chủ trọ hỏi T1 đá sân nào. Tui nói sân có ba đường, một con sông. Bác nói sân gì mà dễ ngập.",
    ],
    vy: [
      "Khách khen thơm quá. Chị chưa pha. Đó là nước lau sàn.",
      "Có khách đưa chị coi hình chuyển khoản. Chị đưa lại hình ly cà phê. Huề.",
      "Khách gọi cà phê ít cà phê, ít sữa, ít đá. Chị đưa cái ly.",
      "Cái bánh trên kệ để phần em đó. Không phải chị để dành. Tại nó ế.",
      "Khách hỏi sao loa quán to vậy. Chị nói: để người gửi hình giả nghe cho rõ là nó đang im.",
      "Chị có cười mà. Hồi nãy, lúc em quay lưng.",
      "Có người gọi dọa cắt điện quán trong năm phút. Chị xin ba phút thôi, chị đang muốn nghỉ sớm.",
      "Quán người ta nuôi mèo cho đông khách. Quán mình có Khang. Cũng ngủ trên ghế, cũng không trả tiền.",
      "Khách góp ý quán nên có nhạc. Chị bật máy xay.",
      "Hôm nay em tới đúng giờ. Chị chưa chuẩn bị tinh thần.",
      "Có anh xin số của chị. Chị đọc số tài khoản quán. Anh chuyển 20 nghìn thật. Chị pha cho một ly.",
      "Khách ngồi từ 8 giờ sáng với một ly đen đá. Chị bắt đầu lo cho đá.",
      "Khách chê cà phê đắng. Chị nói cảm ơn.",
      "Khách hỏi quán có gì đặc biệt. Chị chỉ em. Khách hỏi còn gì nữa không.",
      "Chị dán bảng: quý khách cứ tự nhiên. Hôm sau có người đem võng tới mắc.",
      "Có người chào chị máy pha tự động, không nghỉ, không đi trễ. Chị nói thôi, chị quen cằn nhằn người rồi.",
    ],
    quan: [
      "Mình vừa lập một nhóm chat để bàn cách giảm số nhóm chat.",
      "Theo khảo sát, 100% người được hỏi thấy mình vui tính. Người được hỏi là mẹ mình.",
      "Mình xin báo cáo nhanh: hôm nay trời đẹp. Báo cáo chi tiết mình gửi sau.",
      "Có số lạ gửi mình công văn đóng dấu đỏ. Lề trái lệch nửa phân. Mình trả lại, yêu cầu sửa.",
      "Mình đứng chờ qua đường quen giơ tay. Có xe dừng lại hỏi mình muốn phát biểu gì.",
      "Mình định tỏ tình với một người. Bản thảo lần bảy rồi, còn vướng phần phụ lục.",
      "Mình đánh dấu tài liệu theo màu. Đỏ là gấp, vàng là rất gấp, xanh là hết bút đỏ.",
      "Hồi nhỏ mình chơi trốn tìm toàn thua. Mình hay để lại địa chỉ liên hệ.",
      "Mình kể chuyện cười nhé. Mục một: bối cảnh. Mục hai: nhân vật. Mục ba: mời bạn cười.",
      "Mình lỡ nhắn cho mẹ: đã nhận thông tin, xin cảm ơn. Mẹ chỉ hỏi có về ăn cơm không.",
      "Mình đặt tên con cá là Phụ Lục. Nó hay nằm phía sau.",
      "Tối qua mình nằm mơ thấy họp lớp. Trong mơ vẫn thiếu bốn bạn.",
      "Mình nói chuyện tự nhiên mà. Bạn thấy đó, mình đã bỏ phần kính thưa.",
      "Mình bầu cho bạn khác, vậy mà mình vẫn làm lớp trưởng. Mình kiểm phiếu lại ba lần, rất buồn.",
    ],
    bac: [
      "Kẻ gian gọi, bác lãng tai nên nó phải hét. Hét một hồi cả xóm nghe, nó mắc cỡ nó cúp.",
      "Con học ngành gì? Ngành đó có sửa được cái máy bơm không?",
      "Bác tính tăng tiền phòng. Mà bác tính hoài không ra, nên thôi.",
      "Con Abi nó sủa người quen, còn người lạ thì vẫy đuôi. Bác dạy ngược, lỡ rồi.",
      "Phòng tụi con tối qua cười gì dữ vậy? Bác đứng ngoài nghe nửa tiếng, không hiểu, mà cũng cười.",
      "Người lạ tới tự xưng đi thu phí, xin chút tiền trà nước. Bác rót cho một ly trà, một ly nước.",
      "Trộm vô xóm mình là lạc. Số 12 nằm kế số 47. Bác ở đây bốn chục năm mà còn vô lộn nhà.",
      "Cái ghế này bác đóng, có ba chân thôi. Chân thứ tư là con Abi.",
      "Bác quét lá từ đầu hẻm xuống cuối hẻm. Gió nó quét ngược lại. Hai bên đang huề.",
      "Bác dán giấy: cấm đổ rác chỗ này. Sáng ra có bịch rác, buộc nơ, kèm lời xin lỗi.",
      "Bác đánh cờ một mình. Vậy mà bên kia nó cũng đòi đi lại.",
      "Nó kêu bác bấm phím 1 để gặp nhân viên. Bác đi kiếm cặp kính. Quay lại nó hết giờ làm rồi.",
      "Khang nó tưới cây ớt giùm bác bằng nước mì. Giờ bẻ trái ớt vô là khỏi nêm.",
      "Chìa khóa dự phòng của con bác cất kỹ lắm. Kỹ tới nỗi tuần sau bác kêu thợ khóa.",
      "Hồi trẻ bác hát hay nhất xóm. Hồi đó xóm có hai nhà.",
      "Bác có wifi chớ. Mật khẩu ghi sau lưng cái tủ. Cái tủ thì bác khiêng không nổi.",
      "Xóm mình yên tĩnh lắm con. Trừ gà, chó, loa kéo, xe rác, với bác lúc đi kiếm kính.",
      "Con Linh nói anh Si đá hay hơn anh Rô. Bác không giận. Bác lấy lại cái ghế nó đang ngồi thôi.",
    ],
    co: [
      "Ổ cuối cùng nè con. Con nhìn vô tủ làm chi, nhìn cô nè.",
      "Ăn ớt hông con? Hông hả? Cô lỡ bỏ rồi. Cô hỏi cho biết vậy thôi.",
      "Có người nói lỡ chuyển dư cho cô 180 nghìn, đòi thối lại. Cô nói dư thì đứng đó ăn mười hai ổ đi con.",
      "Mua hai ổ là cô biết con có bạn. Mua một ổ ăn hai bữa là cô biết cuối tháng.",
      "Cô đâu có nhiều chuyện. Cô chỉ hỏi con đi đâu, với ai, mấy giờ về, nhà nó mấy anh em.",
      "Con Abi ngồi đây từ sáng, mắt buồn thiu. Nó ăn ba miếng chả rồi đó. Nó diễn.",
      "Đi thi mà đòi hai trứng hả? Kẹp thêm cây xúc xích vô, thành 100, cô mới bán.",
      "Mã quét tiền cô dán phía trong nắp tủ. Đứa nào muốn dán đè phải chui vô nằm chung với chả.",
      "Con nói ít ớt là cô hiểu. Mà ít của con với ít của cô là hai cái ít khác nhau.",
      "Khang thiếu cô ba ổ. Nó nói ghi sổ đi cô. Cô bán bánh mì chớ cô có bán sổ đâu.",
      "Bữa có đứa dặn cô làm bánh mì đừng bỏ bánh mì. Cô nhìn nó, nó nhìn cô, con Abi nhìn hai cô cháu.",
      "Bữa qua cô đẩy xe ngang trường, nguyên lớp quay ra nhìn. Thầy cũng nhìn. Thầy mua hai ổ.",
      "Nhiều rau ít thịt là lành mạnh. Nhiều thịt ít rau là thêm năm nghìn.",
      "Muốn ăn chịu hả? Được, con chịu khó đứng đó, chừng nào có tiền cô làm.",
      "Bánh mì nóng giòn đây. Nóng là nhờ trời, giòn là nhờ cô.",
    ],
  },

  // Nút kết thúc câu chuyện, lấy ngẫu nhiên nên câu nào cũng phải hợp với mọi câu trước đó. Của cô bánh mì là nút KHÔNG mua.
  reply: {
    linh: ["Kể tiếp đi, tao về đây", "Mẹ tao sau lưng mày kìa", "Tao về, năm phút nữa", "Rồi mày thiếu tao mấy ly?", "Tao thề chưa nghe gì", "Ờ, mà tao đói"],
    khang: ["Tui không quen ông", "Ông nói chuyện hay ông mớ?", "Hay lắm, giờ dọn phòng đi", "Tui ghi sổ rồi nha", "Để tui hỏi bác chủ trọ", "Ông tắm chưa đã"],
    vy: ["Dạ, em giả bộ hiểu rồi", "Vụ này có trừ lương không?", "Chị giỡn hay thiệt vậy chị?", "Dạ, để em hỏi cái loa", "Dạ, em đi lau cái gì đó đây", "Em vô tội, cái ly tự té"],
    quan: ["Đã đọc, chưa hiểu", "Kính thưa Quân, mình đói", "Thở cái đi Quân", "Mình ký tên ở đâu?", "Đồng ý cả ba ý", "Cho xin bản tóm tắt"],
    bac: ["DẠ CON ĂN CƠM RỒI BÁC ƠI", "CON CÓ LA ĐÂU BÁC", "Dạ, bác nói sao con nghe vậy", "Dạ, con Abi chỉ con đó", "Dạ, để con coi máy bơm", "Dạ, gà dậy trước con"],
    co: ["Mai con mua ổ cuối khác", "Con thấy còn cả tủ mà cô", "Con chưa kịp nói mua mà", "Dạ, con ngửi ké chút thôi", "Dạ, con nhường ổ đó cho Abi", "Dạ, con ăn bằng mắt thôi"],
  },

  // Mẹ nói thêm trong cuộc gọi 9 giờ tối.
  mom: [
    "Con ăn cơm chưa? Ăn rồi hả? Ăn với gì? Mì hả? Vậy là chưa ăn.",
    "Khóa cửa sổ chưa con? Khóa rồi thì mở ra cho thoáng. Thoáng rồi thì khóa lại.",
    "Có cô kia gọi báo con trúng học bổng, kêu mẹ đóng phí trước. Mẹ kể chuyện con hồi nhỏ, cổ xin cúp máy.",
    "Con đang ở với Khang hả? Đưa máy cho nó, mẹ hỏi coi nãy giờ con nói xạo mẹ mấy câu.",
    "Mẹ nằm mơ thấy con mặc áo ngược đi thi. Con cúi xuống coi lại giùm mẹ.",
    "Rau là cái màu xanh đó con. Hành trong gói mì không tính.",
    "Hàng xóm hỏi con học ngành gì, mẹ nói ngành khó lắm. Mẹ quên tên, nhưng mẹ nhớ là khó.",
    "Nghe giọng là mẹ biết con ốm hai ký. Đừng cãi, mẹ nghe được mà.",
    "Mẹ gửi xe cho con hộp cá kho, quấn chín lớp băng keo cho chắc. Con đi mượn cây kéo trước đi.",
    "Áo lạnh mẹ gửi con mặc chưa? Nóng hả? Thì mặc cho nó quen đi.",
    "Mẹ mượn phòng con để chút đồ. Có cái máy may, ba bao gạo với bốn con gà con. Gọn lắm.",
    "Con uống nhiều nước vô. Mà cũng đừng nhiều quá. Con lớn rồi, tự biết. Mai mẹ nhắc lại.",
    "Nay mẹ nấu canh, quen tay múc hai chén. Thôi mẹ ăn giùm con, lần sau con về ăn trả lại.",
    "Thôi con ngủ đi, mẹ cúp nha. À mà này. Thôi, mẹ cúp thiệt nha. À, khoan.",
  ],

  // Khách ở quầy chị Vy. mon trùng tên món trong content.js, text luôn kể đủ nguyên liệu để người chơi đoán được món.
  guests: {
    // Khách gọi món
    order: [
      { mon: "Đen đá", text: "Cho ly đen như hạn nộp bài, ngọt như lời hứa, lạnh như nhóm chat. Có đường, có đá nha." },
      { mon: "Đen đá", text: "Đừng bỏ sữa, mình hết tuổi thơ rồi. Cà phê, đường, đá thôi nha." },
      { mon: "Đen đá", text: "Cà phê không sữa, có đường, nhiều đá. Mình vừa đi thi về, cần thứ gì đắng hơn mình." },
      { mon: "Sữa đá", text: "Cà phê, sữa đặc, đá. Ba thứ thôi, đời mình phức tạp đủ rồi." },
      { mon: "Sữa đá", text: "Cà phê sữa đặc, đá leng keng nha. Leng keng cho người ta tưởng mình đang bận." },
      { mon: "Bạc xỉu", text: "Ly nào mà cà phê chỉ ghé ngang cho có mặt á. Sữa đặc, sữa tươi, có đá." },
      { mon: "Bạc xỉu", text: "Bạc xỉu đá. Mình uống cà phê vì hình ảnh, uống hai thứ sữa vì bản thân." },
      { mon: "Đen nóng", text: "Đen nóng, có đường. Ừ, mình biết trời 36 độ. Mình với trời đang giận nhau." },
      { mon: "Đen nóng", text: "Cà phê đường, để nóng, không sữa. Mẹ dặn bớt uống đồ lạnh, mẹ quên dặn bớt cà phê." },
      { mon: "Sữa nóng", text: "Cà phê với sữa đặc, đừng bỏ đá. Mình cần được ôm mà quán đâu có bán." },
      { mon: "Sữa nóng", text: "Giống sữa đá mà đừng có đá. Mình trả tiền cà phê, đâu có trả tiền nước đá." },
    ],
    // Khách chờ lâu, cột kiên nhẫn sắp cạn
    wait: [
      "Hồi nãy mình khát. Giờ mình chỉ còn tò mò.",
      "Bạn ơi, mình bước vô đây hồi còn trẻ.",
      "Mình kể bạn nghe đời mình nha? Chắc kịp đó.",
      "Bạn làm kỹ quá. Mình gọi có một ly cà phê, đâu có gọi luận văn.",
      "Bạn cứ từ từ. Mình gọi về nhà báo khỏi chờ cơm rồi.",
      "Mình đứng đây lâu tới mức có người tưởng mình là nhân viên, gọi hai ly rồi.",
      "Áo mình hồi mới vô màu đậm hơn vầy nè.",
      "Mình đọc thuộc cái bảng giá rồi. Bạn cần mình đọc ngược hông?",
      "Lúc gọi món, điện thoại mình còn 100% pin đó.",
    ],
    // Khách nhận đúng ly, trả đủ tiền
    thanks: [
      "Cảm ơn bạn. Ba giờ sáng nay nằm mở mắt, mình sẽ nhớ tới bạn.",
      "Uống một ngụm tự nhiên mình tha thứ cho sếp luôn.",
      "Ngon dữ. Mình định chê mà kiếm hoài không ra chỗ.",
      "Thơm quá. Để mình cầm đi ngang quán bên kia cho họ ngửi.",
      "Uống xong tự nhiên muốn đi làm. Thôi để mình ngồi xuống cho nó qua.",
      "Tỉnh liền. Giờ mình mới nhớ mình chưa khóa xe. Chào bạn.",
      "Trời, đúng ly mình tả luôn. Bạn mở thêm dịch vụ nghe mình tâm sự đi.",
      "Nước ngon, người dễ thương, ghế hơi cứng. Hai trên ba, mai mình quay lại.",
    ],
    // Khách đưa hình giả, lúc đã bị nhờ đợi hoặc hỏi lại. Đừng cho nói lúc vừa chìa hình, lộ hết bài.
    fake: [
      "Có dấu tích xanh rõ ràng luôn. Mình tô kỹ lắm đó.",
      "Chuyển rồi mà. Hình chụp hồi hôm qua nè. Ủa, ý mình là hồi nãy.",
      "Loa quán bạn hư rồi. Mình đi quán nào loa cũng hư hết trơn.",
      "Đừng phóng to chỗ đó. Mỏi mắt bạn, tội bạn.",
      "Không tin thì bạn hỏi mấy quán trước coi. Mà thôi, đừng hỏi.",
      "Chữ thành công có hai màu hả? Tại nó thành công tới hai lần.",
      "Mình xài hình này mấy tháng nay có ai nói gì đâu.",
      "Tiền đang trên đường tới đó. Giờ này kẹt xe mà bạn.",
      "Bạn đợi chút, để mình sửa. Ủa, để mình coi lại cái hình.",
      "Mình mà gian thì mình đâu dám quay lại đây. Ủa, bữa trước là người khác đứng quầy hả?",
    ],
    // Khách nhận nhầm món. Game nối thêm câu gọi món ở ngay sau.
    wrong: [
      "Mình gọi cà phê mà bạn đưa mình một câu đố.",
      "Có ly, có cố gắng, chỉ thiếu món mình gọi.",
      "Không sao, ai cũng có lần đầu. Mà ly này nhìn như lần đầu của cả quán.",
      "Ly này của ai mà lạc qua đây tội nghiệp vậy bạn?",
      "Mình chụp hình kỷ niệm ly này rồi. Giờ cho mình xin ly đúng.",
      "Món này chưa có tên hả? Vậy cho mình đặt tên Nhầm nha.",
      "Ly này pha theo tâm trạng phải hông? Mình xin ly pha theo công thức.",
    ],
  },

  // Chị Vy nói thêm lúc hết ca, sau phần tính lương. Hợp với cả ca tốt lẫn ca lỗi.
  vyBoss: [
    "Hết ca. Quán còn nguyên, em còn nguyên. Vậy là đạt.",
    "Vết cà phê trên tạp dề giặt là sạch. Vết trên trần nhà thì chị chưa hiểu.",
    "Em đeo tạp dề ngược từ đầu ca. Chị không nói, tại khách thấy vui.",
    "Chị chấm tám điểm. Trừ một vì em hát. Trừ một vì hát sai lời.",
    "Có khách hỏi lịch làm của em để ghé. Có khách hỏi để né. Chị đưa chung một tờ.",
    "Khách hỏi em có phải chủ quán không. Chị nói chưa. Đừng mừng vội.",
    "Về ăn cơm đi. Nãy giờ bụng em kêu rõ hơn cái loa.",
    "Chị tính khen em. Mà khen xong em cười cả tuần, nên thôi.",
    "Quầy dài có bốn mét mà em chạy cỡ ba cây số. Mai mang giày êm vào.",
    "Hôm nay em nói cảm ơn với cả cái máy xay. Chị thấy hết. Cứ vậy đi.",
    "Có một khúc chị ngồi nghỉ được năm phút. Lâu rồi mới vậy. Mai em tới nữa nhé.",
  ],

  // Bài đăng trên Bảng tin. comments: "Tên: câu bình luận". Bác chủ trọ gõ CHỮ HOA là cố ý, bác không biết tắt.
  posts: [
    { who: "Khang", text: "Tìm dép trái, màu xanh, quai mòn. Ai thấy xin báo. Hậu tạ chiếc phải.", comments: ["Linh: Tui cũng mất chiếc trái nè. Hai đứa mình góp lại được một đôi toàn chiếc phải.", "Bác chủ trọ: HỎI CON ABI ĐI CON."] },
    { who: "Bác chủ trọ", text: "CHÀO BÀ CON. TÔI KHÔNG BIẾT TẮT CHỮ HOA. TÔI KHÔNG CÓ LA AI HẾT.", comments: ["Khang: Dạ, tụi con đọc rõ rồi bác ơi.", "Bác chủ trọ: ĐỪNG NÓI NHỎ VẬY, BÁC LÃNG TAI."] },
    { who: "Chị Vy", text: "Quán mất một cái muỗng nhỏ. Không truy cứu. Chỉ muốn biết nó có sống tốt không.", comments: ["Khang: Nó sống tốt lắm chị. À, ý em là em đoán vậy.", "Chị Vy: Mai đem nó về."] },
    { who: "Tin khu phố", text: "Ai đánh rơi xấp tờ rơi vay nhanh 5 phút ở đầu hẻm thì tới nhận. Bà con đang lót ổ gà.", comments: ["Bác chủ trọ: CON GÀ NẰM LÊN NGỦ LIỀN, CHƯA THẤY NÓ VAY.", "Linh: Nó mà nhắn thử một tin là tụi kia siết luôn cái chuồng."] },
    { who: "Trường Đại học Ven Sông", text: "Đề nghị sinh viên không nuôi cá trong hồ nước chữa cháy của trường.", comments: ["Sinh viên năm tư: Dạ, con cá đó nhập học trước em.", "Quân: Mình đã nhắc nhở con cá."] },
    { who: "Khang", text: "Có số lạ nói đang giữ gói hàng của tui, đòi 99K mới giao. Tui nói giữ luôn đi, nhớ cho nó ăn đúng bữa.", comments: ["Linh: Rồi nó nói sao?", "Khang: Nó kêu tui bớt giỡn. Tui dặn thêm là gói hàng sợ bóng tối."] },
    { who: "Tin khu phố", text: "Nhà nào có gà gáy lúc 2 giờ sáng, đề nghị nói chuyện lại với gà.", comments: ["Bác chủ trọ: TÔI NÓI RỒI. NÓ GÁY LẠI TÔI.", "Khang: Đừng la nó. Nhờ nó gáy tui mới biết tới giờ đi ngủ."] },
    { who: "Chị Vy", text: "Có người gọi báo quán trúng thưởng, cần đóng phí nhận giải. Chị mời họ ra quán uống nước rồi nhận phí luôn.", comments: ["Khang: Họ tới chưa chị?", "Chị Vy: Chưa. Ly đá mời họ tan ba lần rồi."] },
    { who: "Quân", text: "Mình nhặt được một cây bút. Người mất vui lòng mô tả màu bút, nét chữ và lý do đánh rơi.", comments: ["Bạn cùng lớp: Bút xanh, chữ xấu, lý do là ngủ gục.", "Quân: Hồ sơ hợp lệ. Mời bạn tới nhận, đem theo nét chữ."] },
    { who: "Hội sinh viên xa nhà", text: "Cho mình hỏi trứng luộc mấy phút thì chín? Hỏi gấp, nó vừa nổ.", comments: ["Khang: Nổ là chín rồi đó bạn.", "Chủ bài: Cảm ơn bạn. Trần nhà mình cũng chín rồi."] },
    { who: "Linh", text: "Lỡ mua ly nước 45 nghìn. Mình uống từng ngụm, vừa uống vừa làm phép chia.", comments: ["Khang: Ngụm nào đắt nhất?", "Linh: Ngụm bị sặc."] },
    { who: "Cô bánh mì", text: "Con Abi canh xe cho cô từ sáng tới trưa. Cô kiểm lại: mất ba miếng chả, còn nguyên con Abi.", comments: ["Bác chủ trọ: NÓ LẤY LƯƠNG TRƯỚC THÔI", "Linh: Cô còn tuyển không cô"] },
    { who: "Chị Vy", text: "Quy định mới: khách ngồi quá bốn tiếng thì tưới cây giúp quán.", comments: ["Khang: Bữa nay em tưới ba lần rồi, cây nó úng chị ơi.", "Chị Vy: Vậy là em ngồi mười hai tiếng."] },
    { who: "Quân", text: "1. Mai lớp mình nộp bài nhóm.\n2. Bạn nào chưa làm thì nhắn riêng cho mình.", comments: ["Bạn cùng lớp: Mình chưa làm. Bạn định nhắc nhở mình hả?", "Quân: Không. Mình đang tìm người cùng cảnh ngộ."] },
    { who: "Dì Thảo", text: "Bé Na vẽ cả nhà mình nè bà con. Nhìn kỹ đi, ai cũng đẹp.", comments: ["Mẹ: Sao chi trong hinh co tam ngon tay vay Thao", "Dì Thảo: Na nói chị Hai làm nhiều việc quá nên phải vẽ thêm ngón."] },
    { who: "Linh", text: "Mèo nhà mình có năm bé, cần tìm người nuôi. Nuôi mèo cũng được, nuôi mình cũng được.", comments: ["Khang: Nhận người thì có tặng kèm mèo hông?", "Linh: Có. Mà người ăn nhiều hơn mèo nha, suy nghĩ kỹ."] },
    { who: "Tin khu phố", text: "Loa kéo xin về trước 22 giờ. Người hát có thể về trễ hơn.", comments: ["Bác chủ trọ: TÔI HÁT CÓ MỘT BÀI.", "Linh: Bài đó dài hai tiếng bác ơi."] },
    { who: "Hội sinh viên xa nhà", text: "Cuối tháng rồi. Có món nào nấu từ nửa củ hành với một niềm tin không mọi người?", comments: ["Bạn ẩn danh: Có. Phi niềm tin trước, hành cho vô sau.", "Chủ bài: Mình lỡ ăn niềm tin hồi trưa rồi."] },
    { who: "Quân", text: "Mình đính chính: thông báo lúc 8 giờ là đính chính cho thông báo lúc 7 giờ, không phải ngược lại.", comments: ["Bạn cùng lớp: Vậy cái này đính chính cho cái nào?", "Quân: Mời bạn chờ thông báo lúc 9 giờ nhé."] },
    { who: "Linh", text: "Hôm nay mình đi bộ mười nghìn bước. Chín nghìn bước là đi kiếm chỗ gửi xe.", comments: ["Khang: Còn một nghìn bước kia?", "Linh: Đi kiếm lại chiếc xe."] },
    { who: "Khang", text: "Bán áo T1 mặc một lần. Lần đó kéo dài từ tháng 9 tới giờ.", comments: ["Linh: Cho tui ngửi trước rồi tui mới trả giá", "Khang: Khỏi. Tự hạ giá luôn"] },
  ],

  // Nhóm chat xóm trọ trong Tin nhắn, mỗi lần một đoạn theo thứ tự. Một ván dài hiện chín đoạn đầu.
  group: [
    [
      { who: "Bác chủ trọ", text: "AI TẮT CÁI MÁY BƠM GIÙM BÁC" },
      { who: "Khang", text: "Dạ con tắt rồi nha bác" },
      { who: "Bác chủ trọ", text: "GIỜ AI MỞ LẠI GIÙM BÁC" },
      { who: "Bác chủ trọ", text: "BÁC ĐANG GỘI ĐẦU" },
    ],
    [
      { who: "Phòng 02", text: "Tối nay tui tập bài mới. Ai muốn nghe thì nhắn số 1" },
      { who: "Khang", text: "Không muốn nghe thì nhắn số mấy?" },
      { who: "Phòng 02", text: "Chưa có số đó nha" },
      { who: "Bác chủ trọ", text: "BÁC LÃNG TAI MÀ BÁC CŨNG XIN SỐ ĐÓ" },
    ],
    [
      { who: "Số lạ", text: "Chào cả nhà, mình bên thu phí, mỗi phòng chuyển 200 nghìn trong tối nay nhé" },
      { who: "Bác chủ trọ", text: "CHỦ TRỌ ĐÂY. CHÚ Ở PHÒNG NÀO MÀ TÔI KHÔNG BIẾT" },
      { who: "Số lạ", text: "Dạ em phòng 13 ạ" },
      { who: "Bác chủ trọ", text: "NHÀ TÔI CÓ BỐN PHÒNG. VẬY CHÚ THIẾU TÔI TIỀN CHÍN PHÒNG" },
      { who: "Khang", text: "Nó rời nhóm rồi bác ơi" },
    ],
    [
      { who: "Khang", text: "Ai cho tui mượn 20K hông, mai tui trả" },
      { who: "Phòng 03", text: "Ok, mai tui cho mượn" },
      { who: "Khang", text: "Sao nghe kỳ vậy ta" },
      { who: "Phòng 03", text: "Giờ ông mới nghe ông nói đó hả" },
    ],
    [
      { who: "Phòng 01", text: "Tối nay mạng mạnh ghê, ai đổi gói mới vậy?" },
      { who: "Khang", text: "Đâu có. Máy tui rớt mạng nên mấy người mới mạnh" },
      { who: "Khang", text: "Ủa mà phòng 01 nói không có ai ở nhà mà?" },
      { who: "Phòng 01", text: "Đúng rồi, nãy giờ có ai đâu" },
    ],
    [
      { who: "Phòng 03", text: "Có ai thấy cái áo trắng của mình bay ngang không?" },
      { who: "Khang", text: "Có thấy cái màu hồng thôi" },
      { who: "Phòng 03", text: "Áo mình màu trắng mà" },
      { who: "Khang", text: "Hồi nãy nó trắng. Nó rớt vô thau đồ của tui" },
    ],
    [
      { who: "Linh", text: "Ủa, ai thêm tui vô nhóm này vậy? Tui ở xóm kế bên mà" },
      { who: "Bác chủ trọ", text: "NGÀY NÀO CON CŨNG NGỒI ĐÂY NĂM TIẾNG" },
      { who: "Bác chủ trọ", text: "BÁC TÍNH CON VÔ TIỀN RÁC RỒI" },
      { who: "Linh", text: "Dạ" },
    ],
    [
      { who: "Phòng 03", text: "Ai trong nhóm này chứng minh được mình là mình không?" },
      { who: "Khang", text: "Tui là Khang nè" },
      { who: "Phòng 03", text: "Ai giả Khang thì cũng nói y vậy" },
      { who: "Bác chủ trọ", text: "KHANG HẢ? KHANG TỚI PHIÊN QUÉT SÂN ĐÓ" },
      { who: "Khang", text: "Dạ, vậy tui không phải Khang" },
    ],
    [
      { who: "Khang", text: "Mai 6 giờ ai kêu tui dậy với" },
      { who: "Phòng 02", text: "Có con gà của bác kìa" },
      { who: "Khang", text: "Nó kêu lúc 2 giờ lận" },
      { who: "Bác chủ trọ", text: "VẬY LÀ CON CÒN DƯ BỐN TIẾNG ĐỂ NGỒI DẬY" },
    ],
    [
      { who: "Khang", text: "Ai lấy chiếc dép trái của tui vậy?" },
      { who: "Phòng 02", text: "Tui cũng mất chiếc trái nè" },
      { who: "Cô bánh mì", text: "Cô cũng chiếc trái" },
      { who: "Bác chủ trọ", text: "MẤY ĐỨA NHẮN NHỎ THÔI, CON ABI ĐANG NGỦ" },
    ],
    [
      { who: "Chị Vy", text: "Khang, em để quên áo khoác ở quán." },
      { who: "Khang", text: "Dạ, mai em ghé lấy" },
      { who: "Chị Vy", text: "Trong túi có ba cái muỗng của quán." },
      { who: "Khang", text: "Dạ, vậy chắc áo của người khác á chị" },
    ],
    [
      { who: "Bác chủ trọ", text: "THÁNG NÀY TIỀN NƯỚC TĂNG. MẤY ĐỨA TẮM GỌN LẠI NGHEN" },
      { who: "Khang", text: "Dạ, con tiết kiệm từ đầu tháng rồi bác" },
      { who: "Phòng 02", text: "Tụi con biết" },
      { who: "Phòng 03", text: "Cả dãy biết" },
    ],
    [
      { who: "Cô bánh mì", text: "Còn đúng ổ cuối cùng nè, ai lấy cô đem qua cho" },
      { who: "Khang", text: "Con nha cô" },
      { who: "Phòng 03", text: "Con nữa" },
      { who: "Phòng 02", text: "Con hai ổ" },
      { who: "Cô bánh mì", text: "Rồi, bốn ổ cuối cùng. Chờ cô chút" },
    ],
    [{ who: "Bác chủ trọ", text: "TỐI NAY ANH RÔ ĐÁ. PHÒNG NÀO CÓ TI VI THÌ MỞ CỬA" }, { who: "Linh", text: "Bác ơi trận đó đá từ năm ngoái rồi" }, { who: "Bác chủ trọ", text: "VẬY MỞ CỬA COI LẠI" }, { who: "Khang", text: "Phòng con có laptop nè bác, mà đang có trận T1" }, { who: "Bác chủ trọ", text: "T1 GẶP AI" }],
  ],

  // Cà khịa kẻ lừa sau khi đã biết chắc là giả. Mỗi hiệp: me[i] được đáp bằng them[i], chọn câu nào thì hiệp sau vẫn khớp.
  // Kịch bản đầu mỗi khuôn là kịch bản hay nhất, vì ván đầu ai cũng gặp nó. Không dùng khi người nhắn là bạn thật đang bị lừa (kind "victim").
  troll: [
    {
      khuon: "muon",
      scripts: [
        {
          open: "Sao im re vậy? Tưởng thân nhau lắm mà",
          rounds: [
            {
              me: ["Thân chứ. Thân nên mới hỏi: mình tên gì?", "Thân tới mức quên tên mình chưa?", "Thân thì gõ tên mình nghe coi"],
              them: ["Tên thì... thân quá nên mình toàn kêu bạn ơi", "Quên sao được. Tên đẹp mà, đọc lên nghe hay lắm", "Tên bạn... có dấu đúng không?"],
            },
            {
              me: ["Gợi ý nha: có chữ N", "Cho đoán ba lần đó", "Bí thì được hỏi người ngồi kế bên"],
              them: ["Nam? Ngân? Nhân? Nghĩa? Nước?", "Nam. Hoa. Hoa Nam. Hết ba lần chưa?", "Đợi xíu mình hỏi anh Tư... Ảnh nói ảnh cũng đang bí một người"],
            },
            {
              me: ["Hết giờ. Trừ 1 triệu rưỡi nha", "Tiếc quá, giờ bên đó nợ mình 1 triệu rưỡi", "Hết giờ. Chơi tiếp thì đóng 1 triệu rưỡi"],
              them: ["Ủa sao trừ của mình?? Mình đi mượn mà!", "Khoan. Khoan. Ai mượn ai?", "Chơi tiếp mà cũng tốn tiền hả?? ...Có gói ba lượt không?"],
            },
          ],
          end: "Anh Tư ơi ca này nó đòi tiền ngược lại em kìa. Chết, gửi nhầm khung chat.",
          system: "Người dùng này thu hồi tin nhắn không kịp nên đã chặn bạn.",
        },
        {
          open: "Giúp đi mà, kẹt lắm mới hỏi mượn 1 triệu rưỡi đó",
          rounds: [
            {
              me: ["Trùng hợp ghê, mình cũng đang tính hỏi mượn nè", "Kẹt bằng mình không? Mình còn đúng 7 ngàn", "Mình đang chan nước tương. Nước tương cũng mượn"],
              them: ["Ê khoan, mình hỏi trước mà", "7 ngàn?? 7 ngàn thì sống bằng cái gì?", "Mượn nước tương?? Mượn mấy muỗng?"],
            },
            {
              me: ["Quạt phòng mình chỉ quay về phía thằng cùng phòng", "Tối nay ăn nửa gói mì. Nửa kia để dành thi", "Tủ lạnh còn cục đá. Tối nay đổi món"],
              them: ["Thì bước qua xoay cái quạt lại! Hiền quá vậy trời!", "Nửa gói?? Học hành gì nổi với nửa gói mì", "Đá mà ăn với cái gì... Thôi thôi đừng kể nữa"],
            },
            {
              me: ["Hay bên đó cho mình mượn đỡ 20K, mai trả", "Thôi hai đứa mình ráng nha, rồi cũng qua", "Ủa, sao nghe bên đó buồn buồn vậy?"],
              them: ["20K thì... được. KHOAN. Ai đang lừa ai vậy??", "Ráng gì mà ráng! Tui đi lừa... mà nghe cũng thấm ghê", "Tại tui cũng ăn mì từ thứ hai tới giờ chứ sao"],
            },
          ],
          end: "Thôi tui chặn bạn đây. Nói chuyện thêm năm phút nữa chắc tui móc ví ra luôn quá.",
          system: "Người dùng này đã chặn bạn để bảo vệ ví của họ.",
        },
        {
          open: "Chuyển 1 triệu rưỡi liền nha, trễ là không kịp đâu",
          rounds: [
            {
              me: ["Được. Viết đơn xin mượn tiền nha, hai bản", "Được. Mời lấy số. Số 47, đang tới số 3", "Được. Nêu lý do mượn, tối thiểu 200 chữ"],
              them: ["Đơn gì? Người quen với nhau mà đơn từ gì?", "Số 47?? Ở đây có mình tui xếp hàng chứ ai", "200 chữ?? Mượn tiền hay thi văn vậy?"],
            },
            {
              me: ["Đơn thiếu chữ ký phụ huynh rồi", "Viết mực xanh nha, mực đen không nhận", "Kèm ảnh 3x4, mặt thành thật"],
              them: ["Má tui mà biết tui làm nghề này thì khỏi có cơm ăn luôn", "Nhắn tin mà mực xanh mực đen gì trời!!", "Chụp ba tấm rồi. Tấm nào nhìn cũng gian"],
            },
            {
              me: ["Đơn hợp lệ. Hẹn 15 ngày làm việc", "Người duyệt đi ăn trưa rồi, chiều quay lại nha", "Đơn này nộp cửa số 2. Đây là cửa số 1"],
              them: ["15 ngày?? Tui lừa... tui cần trong hôm nay!!", "Người duyệt là ai?? Vậy nãy giờ tui nói chuyện với ai??", "Cửa 2 ở đâu? Khoan, có cửa 2 thiệt hả??"],
            },
          ],
          end: "Đi lừa mà cực hơn đi làm giấy tờ. Tui bỏ nghề. Trả lại tui cái đơn đây.",
          system: "Người dùng này đã chặn bạn. Đơn được cất vào ngăn không ai mở.",
        },
        {
          open: "Chuyển chưa? Chuyển giùm cái đi, đang chờ nè",
          rounds: [
            {
              me: ["Chuyển rồi đó", "Rồi, vừa chuyển xong luôn", "Chuyển hồi nãy rồi, không thấy hả?"],
              them: ["Đâu? Có thấy gì đâu? Chụp màn hình coi", "Thiệt hả! Để coi... ủa, chưa thấy vô", "Chưa thấy. Coi lại đúng số chưa?"],
            },
            {
              me: ["Đúng mà. Chuyển từ giường qua ghế rồi", "Chuyển kênh rồi, đang coi phim nè", "Chuyển con mèo qua chỗ mát rồi đó"],
              them: ["CHUYỂN TIỀN! Ai mượn chuyển chỗ ngồi!!", "Không phải chuyển kênh!! ...Mà phim gì?", "Mèo nào?? Tui cần 1 triệu rưỡi chứ cần mèo hả??"],
            },
            {
              me: ["À tiền hả. Chuyển từ túi trái qua túi phải rồi", "Tiền cũng chuyển rồi. Qua cái hũ khác, kín hơn", "Thôi chuyển đề tài đi, nói tiền bạc mất vui"],
              them: ["TÚI CỦA TUI! Chuyển qua túi của TUI!!", "Hũ nào? Để ở đâu? Khoan, tui hỏi vậy có lộ quá không", "Không chuyển đề tài! Chuyển TIỀN! Trời ơi chữ này hư luôn rồi"],
            },
          ],
          end: "Mai tui xin chuyển công tác.",
          system: "Người dùng này đã chuyển đi. Nơi đến: chỗ nào không có bạn.",
        },
      ],
    },
    {
      khuon: "vien",
      scripts: [
        {
          open: "Sao chưa thấy tiền? Ở đây rối lắm rồi đó!",
          rounds: [
            {
              me: ["Hối ba lần một phút. Có hay hồi hộp không?", "Nghe mệt mỏi quá. Tối qua ngủ mấy tiếng?", "Khoan nói tiền. Bên đó ăn uống gì chưa?"],
              them: ["Hồi hộp thì... có. Mà liên quan gì? Chuyển đi!", "Ba tiếng, làm ca đêm mà. Ủa hỏi chi vậy?", "Chưa. Nhắn tin suốt có tay đâu mà cầm đũa"],
            },
            {
              me: ["Mỏi ngón cái không? Hối nhiều hay bị lắm", "Xưng hô lộn xộn là dấu hiệu thiếu ngủ đó", "Le lưỡi, chụp gửi qua coi"],
              them: ["Mỏi hai ngón luôn. Dán cao hoài không hết", "Hèn gì hồi sáng tui xưng dì với một ông bảy chục tuổi", "Gửi rồi á. Sao im vậy? Có nặng không??"],
            },
            {
              me: ["Chẩn đoán: nghiện hối. Kiêng nhắn tin 30 năm", "Toa thuốc: uống nước, ngủ sớm, đổi nghề", "Bệnh này phải tránh xa ví người khác"],
              them: ["30 năm?? Có thuốc nào nhẹ hơn không bác sĩ?", "Đổi nghề là uống trước hay sau ăn?", "Tránh xa cỡ nào? Hai mét được không bác sĩ?"],
            },
          ],
          end: "Cảm ơn bác sĩ, tui xin nghỉ ca này. À khỏi đóng 2 triệu rưỡi nữa nha, tui bịa đó.",
          system: "Người dùng này đã chặn bạn theo lời dặn của bác sĩ.",
        },
        {
          open: "Lẹ lên, bác sĩ hối đóng 2 triệu rưỡi rồi nè",
          rounds: [
            {
              me: ["Báo cả họ rồi. 23 người đang bao xe lên", "Mới đăng nhóm gia đình, ai cũng đòi đi thăm", "Nhắn hết bà con rồi, khỏi cảm ơn"],
              them: ["23 NGƯỜI?? Báo chi!! Đã nói đừng kể ai mà!", "Xóa! Xóa liền! Trong nhóm có mấy người??", "Ai mượn báo trời ơi! Kêu người ta ở nhà đi!"],
            },
            {
              me: ["Ông Bảy hỏi ở đó có chỗ đậu xe 29 chỗ không", "Cậu Út đem theo con gà, nấu cháo tại chỗ", "Mợ Năm xin số phòng, mợ xách theo hai chiếc chiếu"],
              them: ["29 chỗ?? Không có chỗ đậu! Quay đầu xe đi!!", "Gà sống hay gà chín?? Mà thôi, ĐỪNG ĐEM GÀ!", "Không có phòng! Không có số! Đem chiếu về đi mợ ơi!!"],
            },
            {
              me: ["Tới cổng rồi. Ra phụ khiêng cái nồi", "Cả xe hùn chưa đủ, bên đó trả trước tiền xe nha?", "Ông Bảy đòi gặp bác sĩ hối tiền nói chuyện"],
              them: ["Nồi gì?? Tui có ở đó đâu mà khiêng nồi!!", "Tui là người ĐÒI TIỀN mà! Sao tui trả tiền xe??", "Bác sĩ... bác sĩ nghỉ việc rồi. Mới nghỉ tức thì"],
            },
          ],
          end: "Tui đâu có ở viện nào đâu, đừng đi nữa, kêu xe quay về giùm tui. Tui sợ họ nhà bạn quá.",
          system: "Người dùng này đã chặn bạn, ông Bảy, cậu Út, mợ Năm và con gà.",
        },
        {
          open: "Chuyển tiền chưa? Người ta đang đứng đợi ở quầy nè",
          rounds: [
            {
              me: ["Khỏi chuyển, mình ngồi xe vô tới nơi luôn", "Đang ở ngay quầy nè. Đứng đâu vậy?", "Vô tới cổng rồi, ra đón với"],
              them: ["Vô chi!! Ở đây... ở đây cấm người vô", "Quầy nào? Ở đây nhiều quầy lắm, đừng kiếm", "Cổng nào?? Ai cho vô mà vô??"],
            },
            {
              me: ["Kiếm hoài không ra. Giơ tay lên coi", "Đứng kế máy bán nước nè, thấy chưa?", "Để nhờ người ta đọc loa kiếm nha"],
              them: ["Giơ rồi đó, không thấy hả? Thôi chuyển khoản cho lẹ", "Thấy rồi thấy rồi. Áo xanh đúng không?", "Đừng! Đừng đọc tên! Cái tên đang... bận"],
            },
            {
              me: ["Ủa đây là tiệm phở mà. Vô lộn rồi", "Giỡn đó, nãy giờ nằm nhà đắp mền", "Có vô đâu. Đang đứng mua bánh mì, ổ cuối cùng"],
              them: ["Tiệm phở?? Vậy nãy giờ tui trốn ai???", "ĐẮP MỀN?? Vậy nãy giờ tui nín thở chi trời!!", "Bánh mì?? Tui toát mồ hôi vì một ổ BÁNH MÌ???"],
            },
          ],
          end: "Tui ngồi ở nhà, mà nghe bạn đi kiếm là tui núp sau cái tủ. Núp thiệt á. Thôi, tui nghỉ.",
          system: "Người dùng này đã chặn bạn. Họ vẫn còn núp sau cái tủ.",
        },
      ],
    },
    {
      khuon: "truong",
      scripts: [
        {
          open: "Khoản này 1 triệu chẵn, không thiếu một đồng nhé.",
          rounds: [
            {
              me: ["Mắc quá. 30 ngàn nha, lấy không?", "Đầu hẻm người ta lấy có 50 ngàn à", "Mới mở hàng mà nói thách dữ vậy"],
              them: ["Đây là khoản thu chứ mớ rau hả??", "Đầu hẻm nào? Có ai lấy trước tui rồi hả??", "Không nói thách! Giá niêm yết!!"],
            },
            {
              me: ["Thôi 35. Cho thêm hai trái ớt", "Mua hai lần có bớt không?", "Vậy thôi, mình đi chỗ khác nha"],
              them: ["Ớt gì mà ớt!! ...700 được không?", "Hai lần thì 700 một lần. Khoan, sao tui bớt vậy trời", "Ê khoan! Quay lại! 700! 700 lấy đi!"],
            },
            {
              me: ["40, gói kỹ, cho xin cái bịch", "Nhìn không tươi lắm. 20 thôi", "Để mình đi một vòng rồi quay lại"],
              them: ["40 ngàn thì tui lỗ luôn tiền điện thoại á!", "Tươi mà! Mới làm giả hồi sáng! ...Ý là mới làm", "Ai cũng nói vậy mà có ai quay lại đâu..."],
            },
          ],
          end: "Rồi, 20 ngàn lấy đi, dọn hàng sớm. Ủa mà tui có bán cái gì đâu trời???",
          system: "Người dùng này đã dọn hàng và chặn bạn.",
        },
        {
          open: "Còn 30 phút nữa là 17 giờ. Bạn chuyển 1 triệu liền nhé.",
          rounds: [
            {
              me: ["Bên mình mới 6 giờ sáng. Gà vừa gáy xong", "Xóm mình coi giờ bằng con gà, nó chưa gáy", "17 giờ là gáy mấy tiếng? Nhà mình coi giờ bằng gà"],
              them: ["6 giờ sáng gì?? Bạn ở nước nào vậy??", "Con gà thì liên quan gì tới hạn chót??", "Gáy mấy tiếng là sao?? Là 5 giờ CHIỀU! Chiều đó!"],
            },
            {
              me: ["Con gà gáy sao mình sống vậy, quen rồi", "Đợi nó gáy cái nữa rồi mình tính", "Để mình ra hỏi lại con gà cho chắc"],
              them: ["Bạn tin con gà hơn tin mình hả??", "Chừng nào nó gáy?? Nó có lịch không??", "Hỏi lẹ đi! ...Rồi nó nói sao?"],
            },
            {
              me: ["Nó gáy rồi. Vậy là hết hạn, bạn trễ rồi", "Nó nói bạn xạo", "Nó ngủ rồi. Mai 17 giờ sáng quay lại nha"],
              them: ["MÌNH trễ?? Mình là người đặt cái hạn mà!!", "Nó biết gì mà nói!! ...Mà nó nói vậy thiệt hả?", "Làm gì có 17 GIỜ SÁNG!!!"],
            },
          ],
          end: "Làm nghề ba năm, lần đầu tui thua một con gà. Cho tui gửi lời hỏi thăm nó.",
          system: "Người dùng này đã chặn bạn. Con gà gáy một tiếng, vẫn sai giờ.",
        },
        {
          open: "Nhắc lần cuối: 1 triệu, trước 17 giờ. Trễ tự chịu.",
          rounds: [
            {
              me: ["Câu này thiếu chủ ngữ. Viết lại nha", "Có một lỗi chính tả. Đố biết chỗ nào", "Thông báo gì mà không đánh số từng ý?"],
              them: ["Chủ ngữ nào? Kêu nộp tiền chứ viết văn hả?", "Lỗi nào?? Mình dò ba lần rồi mà??", "1. Nộp tiền.\n2. Nộp lẹ.\n3. Vừa lòng chưa?"],
            },
            {
              me: ["Đỡ rồi. Mà dẫn chứng còn yếu", "Câu cuối hơi cụt. Thêm chút cảm xúc đi", "Mở bài được, mà thân bài toàn đòi tiền"],
              them: ["Dẫn chứng là bạn CHƯA NỘP 1 TRIỆU đó!", "Hoàng hôn buông trên hạn chót. Lòng mình cũng thiếu 1 triệu.", "Thì cả bài có mỗi ý đó thôi chứ còn ý nào nữa"],
            },
            {
              me: ["Chấm 4 điểm. Nộp lại trước 17 giờ nha", "Mời phụ huynh lên gặp mình nói chuyện", "Bài này giống bài người khác. Chép ở đâu ra?"],
              them: ["4 điểm?? Tui viết nguyên buổi sáng mà 4 ĐIỂM??", "Đừng mời má tui. Má tui tưởng tui làm văn phòng", "Thì... anh kia đưa mẫu sao tui gửi vậy à"],
            },
          ],
          end: "Hồi đi học sợ môn văn, giờ đi lừa cũng gặp môn văn. Tui nghỉ. Cho tui xin 5 điểm được không?",
          system: "Người dùng này đã chặn bạn. Điểm tổng kết: 4,5.",
        },
        {
          open: "Bạn nộp 1 triệu chưa? Danh sách chỉ còn thiếu mình bạn.",
          rounds: [
            {
              me: ["Cảm ơn đã nhắn. Đòi tiền bấm 1, xin lỗi bấm 2", "Cuộc trò chuyện này được lưu lại để cười", "Bạn đang đứng thứ 9 trong hàng chờ"],
              them: ["1", "Ủa máy trả lời hả? Cho gặp người thiệt đi", "Thứ 9?? Tám người kia là ai??"],
            },
            {
              me: ["Bạn vừa chọn: chờ lâu hơn. Xin cảm ơn", "Phím 1 bị hư. Bấm phím 1 để báo hư", "Để tiếp tục, vui lòng đừng làm gì hết"],
              them: ["Ai chọn?? Tui có chọn cái đó đâu!!", "1. 1. 1. 1. TRỜI ƠI 1!!!", "Tui không làm gì hai phút rồi đó. Đúng chưa?"],
            },
            {
              me: ["Mời chấm mức hài lòng, từ 4 tới 5 điểm", "Bạn vừa im 2 giây. Xin bắt đầu lại từ đầu", "Đang nối máy với nhân viên: chó Abi"],
              them: ["KHÔNG ĐIỂM! Cho tui gặp quản lý!!", "Đừng. Đừng bắt đầu lại. Tui xin luôn á", "Abi hả? Abi ơi, em biết nó nộp 1 triệu chưa em?"],
            },
          ],
          end: "Đó giờ toàn tui bắt người ta chờ máy. Nay tui biết cảm giác đó rồi. Tui đi xin lỗi từng người đây.",
          system: "Người dùng này đã chặn bạn. Cảm ơn quý khách đã bấm phím 1.",
        },
        {
          open: "Bên mình có giấy, có dấu đỏ đàng hoàng. Bạn còn chờ gì nữa?",
          rounds: [
            {
              me: ["Mình cũng có con dấu nè, khắc bằng củ khoai", "Đỏ cỡ nào? Dấu khoai của mình đỏ sậm lắm nha", "Dấu tròn hay méo? Dấu khoai của mình tròn vo"],
              them: ["Khoai gì? Dấu bên mình là dấu thiệt nha!", "Đỏ là đỏ! Đỏ bình thường! Đỏ... son môi", "Hơi méo xíu tại kê lên đùi mà đóng. Vẫn là dấu!"],
            },
            {
              me: ["Dấu khoai của mình to hơn, vậy là mình thắng", "Mực đó dính tay rửa có ra không?", "Đóng lại cái khác coi, cái này chưa đẹp"],
              them: ["To hơn thì được gì?? ...To cỡ nào?", "Rửa không ra. Ba ngày nay ai cũng tưởng tui bán dưa hấu", "Đóng lại rồi nè. Cái này tròn hơn chưa?"],
            },
            {
              me: ["Đã đóng dấu khoai: đơn đòi tiền bị bác", "Dấu khoai ghi rõ: bên đó nộp mình 1 triệu", "Khéo tay vậy sao không đi làm nghề đàng hoàng?"],
              them: ["Bác rồi hả? Vậy... khiếu nại ở cửa nào?", "Có dấu thiệt hả... Vậy nộp trước 17 giờ hả?", "Thiệt hả? Đó giờ chưa ai khen tui khéo tay hết trơn"],
            },
          ],
          end: "Nói thiệt, dấu của tui khắc bằng cục gôm. Thua củ khoai của bạn là đúng. Tui về bán khoai đây.",
          system: "Người dùng này đã chặn bạn. Lệnh chặn có đóng dấu, hơi méo.",
        },
      ],
    },
    {
      khuon: "viec",
      scripts: [
        {
          open: "Việc nhẹ lương cao, chỉ cần cọc 1 triệu rưỡi thôi nè",
          rounds: [
            {
              me: ["Ngon vậy sao bên đó không làm hết luôn đi?", "Lương cao mà sao còn phải đi nhắn tin dạo?", "Tháng này bên đó kiếm được nhiêu rồi?"],
              them: ["Thì... tại mình tốt bụng, chừa cho người khác", "Tại... tại mình đam mê nhắn tin", "Nhắn 300 người, 299 người chặn. Còn mình bạn đó"],
            },
            {
              me: ["Làm bên đó có lương cứng không?", "Tết có thưởng không hay nhắn xuyên Tết?", "Sếp có bao cơm trưa không?"],
              them: ["Cứng thì có. Khó lấy cứng ngắc luôn", "Năm ngoái đòi tiền tới giao thừa. Toàn được chúc lại sức khỏe", "Có bao. Mà bao nhiêu trừ lương bấy nhiêu"],
            },
            {
              me: ["Quán cà phê gần đây cần người rửa ly, không cọc", "Đi phụ quán đi. Hết ca là có tiền liền", "Có chỗ này lương thấp, mà là lương thiệt"],
              them: ["Không cọc thiệt hả?? Coi chừng lừa đó bạn!", "Tiền liền luôn? Không cần nhắn thêm ai hết hả?", "Lương thiệt là... là cầm lên được đó hả?"],
            },
          ],
          end: "Tui nộp đơn nghỉ rồi. Mà sếp nói muốn nghỉ phải đóng cọc 1 triệu rưỡi. Khoan. KHOAN ĐÃ.",
          system: "Người dùng này đã nghỉ việc. Khung chat không còn ai trực.",
        },
        {
          open: "Cọc 1 triệu rưỡi là vô làm liền. Suất này nhiều người xin lắm nha",
          rounds: [
            {
              me: ["Trước khi cọc, cho mình phỏng vấn bên đó chút", "Vì sao bạn muốn lấy tiền cọc của mình?", "Mời bạn giới thiệu bản thân trong 30 giây"],
              them: ["Ủa mình tuyển bạn mà? Ờ thì... hỏi đi", "Vì mình năng động, chịu được áp lực... khoan", "Mình 27 tuổi, hai năm kinh nghiệm đòi cọc"],
            },
            {
              me: ["Điểm yếu lớn nhất của bạn là gì?", "Vì sao bạn nghỉ chỗ làm cũ?", "Bạn thấy mình ở đâu trong 5 năm tới?"],
              them: ["Mình hơi buồn khi người ta không cọc", "Sếp cũ ôm tiền cọc trốn mất. Lừa luôn cả tụi mình", "5 năm hả? Chắc lúc đó cũng được thả... thả lỏng rồi"],
            },
            {
              me: ["Cảm ơn bạn. Có gì bên mình sẽ liên lạc lại", "Hồ sơ được, mà bên mình cần người thiệt thà", "Muốn vô vòng hai thì cọc mình 1 triệu rưỡi"],
              them: ["Câu đó là rớt rồi đúng không? Nói thiệt đi", "Thiệt thà học ở đâu? Có lớp buổi tối không?", "Xin việc mà bắt cọc?? Vô lý vậy ai mà... à"],
            },
          ],
          end: "Phỏng vấn mười hai chỗ rớt hết mới đi làm nghề này. Giờ làm nghề này cũng bị đánh rớt. Thôi.",
          system: "Người dùng này đã rút hồ sơ và chặn bạn.",
        },
        {
          open: "Bạn cọc 1 triệu rưỡi xong là mình mở việc lương cao liền nhé",
          rounds: [
            {
              me: ["Mình bắt đầu làm luôn rồi, khỏi hướng dẫn", "Đồng phục size M nha. Có nón không?", "Khoan, cho mình xin nghỉ phép năm trước đã"],
              them: ["Làm cái gì?? Đã giao việc gì đâu mà làm??", "Đồng phục gì? Làm ở nhà mà mặc cho ai coi?", "Chưa vô làm mà nghỉ phép??"],
            },
            {
              me: ["Làm xong 14 báo cáo rồi, toàn về bên đó", "Mai họp lúc 5 giờ sáng nha, ai trễ hít đất", "Mình lập nhóm công ty rồi, thêm bên đó vô luôn"],
              them: ["Về tui?? Báo cáo gì về tui?? Ai cho??", "5 giờ sáng?? Ai duyệt cái lịch đó??", "Cho ra! Sao trong nhóm có cả con gà vậy??"],
            },
            {
              me: ["Hôm nay bạn trả lời chậm. Mình trừ lương nha", "Quý này bạn chưa đạt. Mình buồn lắm", "Mình vừa lên làm sếp của bạn. Báo cáo đi"],
              them: ["Trừ lương tui?? Tui là người tuyển bạn mà??", "Dạ em xin lỗi, quý sau em cố gắng... ủa?", "Dạ hôm nay em nhắn được 40 người... ủa khoan"],
            },
          ],
          end: "Dạ em xin nghỉ việc. Lý do: em không biết em đang làm cho ai nữa.",
          system: "Đơn nghỉ việc đã được duyệt. Người dùng này đã chặn bạn.",
        },
        {
          open: "Cọc 1 triệu rưỡi thôi, mai rút lại được liền mà",
          rounds: [
            {
              me: ["Cọc bằng dép được không? Còn đúng một chiếc", "Một chiếc dép với cái nồi cháy đáy, lấy đỡ nha?", "Cọc hả? Có cây cọc phơi đồ với một chiếc dép nè"],
              them: ["Cọc là TIỀN! ...Mà sao có một chiếc?", "Ai đời cọc nồi cháy với nửa đôi dép?? Cọc TIỀN!", "Cọc TIỀN! Không phải cây cọc! Cũng không phải dép!!"],
            },
            {
              me: ["Hàng hiếm đó, chiếc kia chó tha mất rồi", "Định giá lại đi, món này nhiều kỷ niệm lắm", "Thêm con gà trống gáy sai giờ nữa, đủ chưa?"],
              them: ["Hiếm gì mà hiếm! ...Size mấy?", "Kỷ niệm không rút ra tiền mặt được bạn ơi!", "Gà sống hả? Ở đây có chỗ... KHÔNG! KHÔNG LẤY GÀ!"],
            },
            {
              me: ["Vậy là cọc xong rồi đó. Mình lên hạng gì?", "Mai rút lại liền nha, như bên đó hứa", "Hẹn giao hàng trước cổng phường nha, chỗ đó sáng"],
              them: ["Lên hạng... dép. KHÔNG! KHÔNG CÓ HẠNG DÉP!", "Mai chưa rút được. Phải cọc thêm chiếc nữa. Trời ơi tui nói gì vậy", "Cổng phường hả? Bữa đó tui bận. Bữa nào tui cũng bận"],
            },
          ],
          end: "Đi đòi 1 triệu rưỡi mà suýt chở đồ cũ về nhà. Vợ tui hỏi thì tui nói sao.",
          system: "Người dùng này đã chặn bạn. Đồ của bạn vẫn là của bạn.",
        },
      ],
    },
  ],

  // Nghĩ thầm ngay sau khi cà khịa xong. Câu đầu và hai câu cuối nhắc ngoài đời thì chặn và báo cáo, đừng cắt câu đầu.
  after: [
    "Hắn mất mười phút, mình mất không đồng nào. Ngoài đời thì khỏi giỡn, chặn với báo cáo là xong.",
    "Hắn chặn mình trước. Lần đầu tiên bị chặn mà thấy tự hào.",
    "Từ hồi nhập học tới giờ chưa ai nói chuyện với mình lâu vậy.",
    "Kỹ năng này ghi vô hồ sơ xin việc dưới mục nào ta?",
    "Tự nhiên thấy tội hắn ghê. Được ba giây thì hết.",
    "Khang thiếu mình 20K mình còn chưa đòi nổi, vậy mà có người đòi mình cả triệu.",
    "Mình câu giờ giỏi vậy, hèn gì bài tập lớn cũng chưa làm.",
    "Trong game mới rảnh vậy thôi. Ngoài đời mình bấm chặn, bấm báo cáo, rồi đi ăn.",
    "Ngoài đời nói càng nhiều hắn càng biết nhiều. Chặn với báo cáo có hai cái bấm, để dành sức mà ngủ.",
  ],

  // Quảng cáo bật lên trong điện thoại. close là chữ trên nút tắt, cái nút chạy trốn hai lần.
  ads: [
    { from: "Kết bạn quanh đây", text: "Có người cách bạn 3 mét muốn làm quen!", close: "Khang, ngủ đi" },
    { from: "Vay Cái Rẹt", text: "Vay 5 phút có tiền! Lãi suất hiện ra sau khi bạn ngủ.", close: "Vậy tui thức luôn" },
    { from: "Thầy xem tướng online", text: "Thầy biết trước là bạn sẽ bấm tắt. Thầy buồn, nhưng thầy biết trước rồi.", close: "Thầy hay quá, tắt nha" },
    { from: "Thầy xem tướng online", text: "Thầy vừa bị lừa 3 triệu. Bạn có biết ai coi giùm thầy không?", close: "Sao thầy không coi trước" },
    { from: "Khóa học làm giàu", text: "Học phí 5 triệu. Bài 1: làm sao kiếm lại 5 triệu.", close: "Tui đậu bài 0 rồi" },
    { from: "Tổng đài trúng thưởng", text: "Chúc mừng! Bạn trúng một xe máy. Phí nhận xe bằng đúng giá chiếc xe.", close: "Tui đi bộ quen rồi" },
    { from: "Lấy lại tiền bị lừa", text: "Bạn từng bị lừa? Tụi mình lấy lại giúp. Chỉ cần đưa trước 2 triệu.", close: "Nghe quen lắm nha" },
    { from: "Tuyển dụng gấp", text: "Không cần kinh nghiệm, không cần bằng cấp, không cần hỏi là làm gì.", close: "Tui lỡ hỏi rồi" },
    { from: "Điện thoại 500K", text: "Nguyên hộp, mới tinh. Điện thoại bán riêng.", close: "Khang ơi đừng mua" },
    { from: "Đất nền ven sông", text: "Cách trung tâm 5 phút bằng trực thăng. Nước lên thì cách 3 phút bằng xuồng.", close: "Trực thăng tui đang sửa" },
    { from: "Phim hay mỗi tối", text: "Bấm X để tắt quảng cáo. X nào cũng là quảng cáo.", close: "Chữ X này chắc thiệt" },
    { from: "Dọn Máy Thần Tốc", text: "Máy bạn có 99 con vi rút! Tải ngay để có con thứ 100.", close: "99 con đủ đá banh rồi" },
    { from: "Quà tri ân", text: "Bạn là khách hàng thứ 1.000.000! Lần thứ tư trong tuần!", close: "Nhường người kế tiếp" },
    { from: "Tin khẩn", text: "Chuyển tin này cho 10 người. Nếu không thì... tụi tui chưa nghĩ ra.", close: "Nghĩ xong nhắn tui" },
    { from: "Khảo sát 2 phút", text: "Chỉ mất 2 phút của bạn! Câu 1 trên 240.", close: "Câu 1: thôi" },
    { from: "Kho giày 50K", text: "Giống hàng thật 99%. 1% còn lại là chiếc bên trái.", close: "Khang cũng thiếu bên trái" },
    { from: "Săn sale 0 giờ", text: "Áo mưa 0 đồng! Phí giao 89K, phí gói 40K, phí vui 5K.", close: "Tui thích dầm mưa" },
    { from: "Vương Quốc Gà", text: "Vô game nhận liền một con gà. Nạp 500K gà mới biết gáy.", close: "Xóm tui có gà miễn phí" },
    { from: "Bảo hiểm rớt máy", text: "Rớt máy là đền! Điều kiện: máy chưa từng rớt, và sẽ không rớt.", close: "Vừa rớt hồi nãy" },
    { from: "Tinh dầu ngủ ngon", text: "Khó ngủ? Bấm nghe giới thiệu 90 phút là ngủ liền.", close: "Trường tui có môn này" },
    { from: "Nệm Êm", text: "Nằm là ngủ, giá bằng ba tháng tiền trọ. Tặng kèm một cái gối để khóc.", close: "Chiếu tui cũng nằm được" },
  ],

  // Thông báo vô tri của điện thoại. fun.js nhảy 10 câu mỗi lần, nên giữ số câu lẻ và không chia hết cho 5 (đang là 19) để cả năm không lặp.
  notify: [
    { app: "Pin", text: "Còn 1%. Bạn có lời nào muốn nhắn lại cho mọi người không?" },
    { app: "Pin", text: "Đã cắm sạc 3 tiếng. Chưa cắm đầu kia vô ổ điện." },
    { app: "Bộ nhớ", text: "Đầy rồi. Bạn có 4.000 ảnh chụp bảng, số ảnh đã mở ra coi lại: 0." },
    { app: "Bước chân", text: "Hôm nay bạn đi 212 bước. 200 bước là đi kiếm cục sạc." },
    { app: "Thời tiết", text: "Nắng đẹp cả ngày. Riêng chỗ bạn phơi đồ thì mưa." },
    { app: "Ghi chú", text: "Ghi chú 3 tháng trước: \"nhớ kỹ cái này, quan trọng lắm\". Hết ghi chú." },
    { app: "Lịch", text: "Nhắc bạn trả sách thư viện, lần thứ 41. Tụi mình vẫn tin bạn." },
    { app: "Thời gian màn hình", text: "Tuần này bạn nhìn màn hình 49 giờ. Màn hình bắt đầu thấy ngại." },
    { app: "Wifi", text: "Có mạng mới gần bạn: KHANG TRA 20K DI. Sóng rất mạnh." },
    { app: "Wifi", text: "Đã nhớ mật khẩu quán chị Vy. Chị Vy vừa đổi mật khẩu." },
    { app: "Chi tiêu", text: "Tháng này bạn tiêu nhiều nhất cho mục Khác. Khác là trà đá." },
    { app: "Nhịp tim", text: "Tim đập nhanh bất thường. Có phải mẹ vừa gọi bạn bằng cả họ lẫn tên?" },
    { app: "Cập nhật", text: "Bản mới đã sửa 3 lỗi và thêm 4 lỗi vui hơn." },
    { app: "Bản đồ", text: "Từ phòng tới trường mất 12 phút. Bạn hay đi lúc còn 4 phút." },
    { app: "Học ngoại ngữ", text: "Chuỗi học 1 ngày của bạn đã đứt. Kỷ lục cũ cũng là 1 ngày." },
    { app: "Bàn phím", text: "Câu bạn gõ nhiều nhất: \"tới liền\". Vị trí lúc gõ: trên giường." },
    { app: "Tìm đồ", text: "Đã thấy chiếc dép trái. Nó đang di chuyển, tốc độ ngang một con chó." },
    { app: "Sổ nợ", text: "Khang hẹn mai trả. App đã đặt lịch nhắc vào ngày mai, lần thứ 63." },
    { app: "Máy tính", text: "Bạn đã cộng lại tiền phòng 6 lần. Lần nào cũng ra số đó." },
  ],

  // Màn hình chờ lúc mở game, lấy ngẫu nhiên một câu.
  loading: [
    "Khang nói mai trả. Đang chuyển sang ngày mai... Khang nói mai trả.",
    "Đang hỏi cung con Abi. Nó đòi luật sư...",
    "Đang đánh thức Khang. Dự kiến xong: trưa.",
    "Quân đang lập danh sách những người chờ màn hình này...",
    "Đang đếm tiền trong ví. Xong rồi, lẹ ghê.",
    "Đang vá chỗ dột. Đã dời được chỗ dột qua chỗ Khang nằm.",
    "Mẹ hỏi: tải xong chưa, ăn cơm chưa?",
    "Đang phơi đồ. Trời bắt đầu mưa...",
    "Con mèo nhà Linh đang nằm trên thanh tải...",
    "Linh nhắn: 5 phút nữa tới. Cứ ngồi xuống đi, còn lâu.",
    "Bạn được ngủ đủ 8 tiếng. Trong game thôi.",
    "Game tải xong rồi, đang đợi thêm chút cho có không khí...",
    "Đang kéo mặt trời lên. Nặng quá, nhờ Khang phụ. Khang nói mai phụ.",
    "Đang nấu mì. Vui lòng không mở nắp...",
    "Cô bánh mì đang nướng ổ cuối cùng thứ 38...",
    "Kẻ lừa đảo quên đặt báo thức. Bạn đi trước đi.",
    "Đang chờ Khang đánh xong ván này. Ván này là ván thứ sáu của ván này.",
  ],

  // Dòng tổng kết vui ở trang cuối năm. when là điều kiện để code chọn dòng, {n} thay bằng số đếm. Trong ngoặc là chỗ lấy số.
  endings: [
    { id: "sach", text: "Cả năm không sập bẫy nào. Trong nhóm của bọn lừa đảo, số bạn được ghim: \"đừng nhắn, mất công\"." },
    { id: "nhactin", text: "Vấp một lần rồi đi nhắc cả xóm. Bọn lừa đảo lấy của bạn một lần, mất luôn cái hẻm." },
    { id: "cakhia", text: "Đã khiến {n} kẻ lừa đảo xin nghỉ. Phòng nhân sự bên đó nhắn: bạn tha cho tụi em." },
    { id: "giau", text: "Cuối năm vẫn còn dư tiền. Khang đánh hơi thấy rồi, đang đứng ngoài cửa." },
    { id: "ngheo", text: "Ví còn đủ mua một ổ bánh mì. Ổ cuối cùng, theo cả hai nghĩa." },
    { id: "ca", text: "Pha cà phê đậm tới mức con gà trống cũng mất ngủ. Hèn gì nó gáy lúc 2 giờ sáng." },
    { id: "phasai", text: "Pha nhầm {n} ly. Có một ly khách khen, chị Vy đang bắt bạn nhớ lại coi đã bỏ cái gì." },
    { id: "da", text: "Đá văng {n} món đồ trong hẻm. Con Abi lo khâu hậu cần." },
    { id: "te", text: "Trượt vỏ chuối {n} lần. Vỏ chuối nằm yên một chỗ, người đi tìm nó là bạn." },
    { id: "khang", text: "Khang trả hết nợ rồi. Hôm sau Khang qua mượn lại, cho có cớ ngồi chơi." },
    { id: "quan", text: "Quân trao bạn giấy khen số 01. Giấy khen số 02 dùng để khen giấy khen số 01." },
    { id: "dongdu", text: "Cuối năm không ai chặn bạn, trừ bọn lừa đảo. Cái nào cũng đáng tự hào." },
    { id: "me", text: "Trả lời \"con ăn rồi\" đủ 9 tháng. Mẹ tin được hai tháng, bảy tháng kia mẹ gửi cá kho." },
    { id: "baotin", text: "Báo tin lẹ tới mức xóm tính dẹp cái loa đầu hẻm, gắn bạn lên thay." },
    { id: "nghioan", text: "Nghi nhầm {n} người tốt. Có bữa soi gương, bạn còn bắt người trong gương chứng minh." },
    { id: "hoilai", text: "Gọi hỏi lại {n} lần. Tổng đài thuộc giọng bạn, bắt máy là hỏi: bữa nay vụ gì em?" },
    { id: "banhmi", text: "Mua {n} ổ bánh mì, ổ nào cũng là cuối cùng. Về mặt toán học, cô đúng được một lần." },
    { id: "ban", text: "Ghi {n} bàn vô khung thành hai chồng gạch. Bác chủ trọ tính mở giải, đội vô địch được miễn quét hẻm một tuần." },
    { id: "dep", text: "Đầu năm bạn có hai chiếc dép, cuối năm còn một. Con Abi thì lời mười bảy." },
  ],

  // Người trong xóm nói sau cuộc gọi giả công an cuối năm học, cho người chơi thở. Dạng "Tên: câu nói". Không nhắc còn hay mất tiền.
  climaxAfter: [
    "Khang: Mì nè, tui bỏ hai trứng luôn. Trứng thứ hai là tui mượn của ông/bà đó, mai trả kkk.",
    "Khang: Nó bắt ở một mình hả? Ở chung với tui từ đầu năm, tui còn chưa được ở một mình bữa nào.",
    "Bác chủ trọ: Bác ở xóm này bốn chục năm, nửa đêm chỉ có con gà được quyền gọi bác dậy.",
    "Bác chủ trọ: Nó mà gọi nữa thì đưa bác nghe. Bác lãng tai, bác bắt nó nói lại tới sáng.",
    "Linh: Nó dặn mày không được kể ai hả? Rồi, giờ kể tao nghe, kể Khang, kể con Abi, kể luôn con gà.",
    "Chị Vy: Chị đem trà gừng qua, không tính tiền. Mật khẩu wifi hôm nay chị cũng cho luôn, đừng quen.",
    "Quân: Một, bạn an toàn. Hai, mình chạy vội nên mặc áo ngược. Ba, chuyện thứ hai xin đừng ghi vô biên bản.",
    "Cô bánh mì: Ổ cuối cùng cô để phần con nè. Lần này cuối thiệt. Mấy ổ dưới đáy giỏ là của ngày mai.",
  ],

  // Con Abi tha dép đi
  steal: [
    "Abi tha chiếc dép đi. Đi thẳng, không quay đầu. Dân chuyên nghiệp.",
    { who: "khang", text: "Ê! Dép! Dép tui! ...Ủa, dép ai vậy?" },
    { who: "bac", text: "Abi! Trả dép người ta! ...Rồi, nó giả bộ lãng tai giống bác." },
    { who: "linh", text: "Mày vừa chuyền cho nó một đường đẹp đó." },
  ],

  // Đụng xe máy làm xe hú còi
  alarm: [
    "Cái xe la làng. Bạn giơ hai tay lên, dù chưa ai bắt.",
    "Phòng 03 ló đầu ra: \"Xe la thiệt hay ai giả tiếng xe la?\"",
    { who: "bac", text: "Cái xe đó nhát lắm con. Con mèo đi ngang nó còn la." },
    { who: "khang", text: "Hông phải tui nha! ...Ủa, lần này hông phải tui thiệt." },
  ],

  // Chơi với Abi. need: phải thân cỡ nào nó mới chịu làm. no: câu khi nó từ chối, yes: câu khi nó làm
  abi: {
    mood: ["còn đang dò xét bạn", "thấy bạn cũng được", "coi bạn là bạn", "người một nhà"],
    hello: [
      "Con chó duy nhất của hẻm 417 ngước lên. Nó đang rảnh, và nó muốn bạn biết điều đó.",
      "Abi ngoắc đuôi. Chưa rõ là mừng bạn hay mừng cái túi bánh mì.",
      "Abi nhìn dép bạn. Chiếc trái.",
    ],
    tricks: [
      { id: "ngoi", name: "Ngồi", need: 0, yes: ["Abi ngồi xuống ngay ngắn. Thật ra nó định ngồi từ trước rồi.", "Ngồi. Lưng thẳng hơn bạn lúc học online."], no: [""] },
      { id: "battay", name: "Bắt tay", need: 2, yes: ["Abi đưa chân trái. Hai bên ký kết trong không khí hữu nghị.", "Bắt tay lần nữa. Tay bạn giờ có mùi hẻm."], no: ["Abi nhìn bàn tay bạn. Mới quen, bắt tay sớm quá, lỡ bạn là người lạ thì sao.", "Nó đang học thói cảnh giác. Vuốt nó thêm đi."] },
      { id: "sua", name: "Sủa", need: 3, yes: ["Gâu! Phòng 03 đáp lại bằng một tiếng ho.", "Gâu gâu! Dịch ra là: ai gọi đòi mã thì cúp máy."], no: ["Abi ngáp. Nó chỉ sủa khi có hợp đồng.", "Nó liếc bác chủ trọ, ý là đang giờ nghỉ trưa."] },
      { id: "lan", name: "Lăn", need: 6, yes: ["Abi lăn một vòng, chìa cái bụng. Đường mới quét, nó quét thêm lần nữa.", "Lăn xong nó nằm luôn. Coi như hết ca."], no: ["Abi nhìn mặt đường, nhìn bộ lông, nhìn bạn. Ai giặt?", "Lăn thì phải thân. Bụng là chỗ riêng tư."] },
      { id: "xoay", name: "Đuổi đuôi", need: 9, yes: ["Abi rượt cái đuôi ba vòng. Tỉ số vẫn là đuôi dẫn trước.", "Suýt nữa bắt được. Cái đuôi này có nghề."], no: ["Nó với cái đuôi đang giận nhau. Để bữa khác.", "Abi thấy trò này hơi trẻ con so với mức thân hiện tại."] },
      { id: "chet", name: "Giả chết", need: 12, yes: ["Abi ngã cái đùng, nằm im re. Đuôi thì vẫn vẫy.", "Diễn quá đạt. Con gà đi ngang cúi đầu mặc niệm."], no: ["Vai này nặng đô, Abi đòi cát xê trước. Trả bằng bánh mì.", "Nó chỉ chết vì người nhà thôi."] },
    ],
    fetch: [
      "Abi nhả trái bóng dính nước miếng xuống chân bạn. Mời bạn cầm.",
      "Bóng về tới nơi. Nó đang chờ, và nó biết bạn không có việc gì làm.",
      "Lượt nữa? Abi hỏi bằng cái đuôi.",
    ],
    // Xoa trực tiếp lên người Abi: xoa chỗ nào ra câu chỗ đó
    pet: {
      dau: ["Đầu Abi tròn và ấm như cái bánh bao vừa ra lò.", "Nó dụi đầu ngược vô tay bạn. Ai vuốt ai đây?"],
      tai: ["Tai này vểnh, tai kia xòe. Bắt sóng cả hai đài.", "Mềm dữ. Cả xóm chưa ai có cái áo nào vải như vầy."],
      cam: ["Abi ngửa cổ, mắt lim dim. Ông hoàng của hẻm 417.", "Gãi cằm một cái, nó quên luôn nó là chó giữ nhà."],
      lung: ["Lông lưng mượt. Bác chủ trọ xài dầu gội không bằng.", "Vuốt tới đâu cái mông lắc theo tới đó."],
      bung: ["Bụng trắng bụng mềm. Cái chân sau tự đạp, không ai điều khiển.", "Đây là đặc quyền. Khang ở đây ba năm chưa được."],
      duoi: ["Abi quay lại nhìn cái tay bạn. Đuôi là hàng trưng bày.", "Nó rút đuôi về. Khu vực này chưa cấp phép."],
      chan: ["Bạn cầm chân, nó tưởng bắt tay. Rất hân hạnh.", "Đệm thịt mềm xèo. Mùi bánh tráng nướng."],
      mui: ["Bíp. Mũi ướt, hàng chính hãng.", "Bíp lần nữa. Nó hắt xì vô mặt bạn, hòa nhau."],
    },
    itch: "TRÚNG CHỖ NGỨA! Abi mềm nhũn như cọng bún.",
    belly: "Abi ngã ra, chìa bụng. Mời bạn xoa.",
    rub: ["Giữ chuột rồi xoa lên người Abi", "Lấy ngón tay xoa lên người Abi"],
    call: ["Bạn huýt sáo. Abi phóng tới như có người vừa mở bịch bánh.", "Nghe huýt sáo là nó chạy. Con gà cũng ngước lên, nhưng thôi."],
    far: "Abi có nghe, mà chưa tìm ra đường tới chỗ bạn.",
    indoor: "Trong nhà mà ném bóng là đền ly. Dắt nó ra hẻm đã.",
    busy: "Miệng Abi đang bận ngậm đồ. Đồ của ai thì nó không khai.",
    sniff: "Abi hít hít mấy cái rồi chạy đi. Theo nó coi.",
    found: "Abi ngồi xuống, nhìn chằm chằm. Chỗ này có gì đó bạn nên xem.",
    stash: ["Abi dắt bạn tới kho dép của nó. Toàn chiếc trái. Nó tự hào lắm.", "Hôm nay hẻm không có gì lạ. Nó khoe kho dép cho bạn khỏi về tay không."],
    walk: ["Abi đi theo sát gót. Từ giờ trở đi bạn có vệ sĩ cao bốn tấc.", "Hai đứa đi dạo. Người ngoài nhìn vô khó biết ai dắt ai."],
    stay: "Abi ngồi lại. Nó sẽ đợi, miễn là không có bánh mì đi ngang.",
  },

  // Cho Abi ăn bánh mì
  feed: [
    "Bạn bẻ cho Abi nửa ổ. Nó ăn xong, nhìn nửa còn lại, nhìn bạn. Hai bên hiểu nhau.",
    "Abi ăn phần ruột, chừa vỏ. Quen cô bánh mì lâu nên nó kén.",
    "Nó ăn xong, đặt chân lên tay bạn. Chân trái. Coi như đóng dấu.",
  ],

  // Mua bánh mì
  bread: [
    "Của con đây, ổ cuối cùng. Người kế tiếp lại đây, còn đúng ổ cuối cùng!",
    "Cô bỏ thêm miếng chả đó, đừng nói con Abi.",
    "Ăn liền cho giòn nghe con. Để nguội nó cứng như giáo trình.",
  ],
  noMoney: "Kẹt tiền hả con? Ổ cuối cùng này cô giữ cho, mai ghé. Mai cũng còn ổ cuối cùng mà.",

  // Sút bóng vô khung thành cuối hẻm, theo thứ tự bàn thắng. Bàn 7 của bác, bàn 10 của Linh.
  goal: [
    { who: "linh", text: "Vô! Khung thành có hai cục gạch mà tao vẫn thấy xúc động nha." },
    { who: "bac", text: "Vô nữa! Phải chi ti vi bác còn sống, bác đòi chiếu chậm lại liền." },
    { who: "khang", text: "Bên ngoài ai thắng mà la dữ vậy? T1 hả? Hông phải hả? Ờ." },
    "Hai chồng gạch rung nhẹ. Abi nhìn chiếc dép bên trái, nuốt nước miếng.",
    { who: "quan", text: "Bàn thứ năm. Mình đã lập biên bản, có dấu chân con gà làm chứng." },
    { who: "co", text: "Đá trúng xe cô là cô tính tiền một ổ nghen. Ổ cuối cùng đó." },
    { who: "bac", text: "BẢY BÀN! SỐ BẢY CỦA ANH RÔ! Bác nhảy xoay một vòng nè con! ...Đỡ bác xuống con ơi." },
    { who: "linh", text: "Bác chủ trọ trật lưng rồi. Mày sút nhẹ lại, bác còn đòi ăn mừng nữa kìa." },
    { who: "vy", text: "Chín bàn. Lương quán chị tính theo ly, không tính theo bàn nha em." },
    { who: "linh", text: "MƯỜI! SỐ CỦA ANH SI! Bác ơi bác thấy chưa bác?" },
    { who: "bac", text: "Bác không thấy gì hết. Bác nhắm mắt từ bàn thứ tám." },
  ],
  ma_cu: "Có tiếng cục tác sau lưng. Từ giờ con gà đi theo bạn. Không ai hiểu vì sao, kể cả con gà.",
};

if (typeof module !== "undefined") module.exports = HAI;
