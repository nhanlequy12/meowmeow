"use strict";
/* Sổ tay dễ đọc: chia nhóm, ô tìm kiếm, nhãn MỚI cho chương chưa đọc, khung "Điều cần nhớ" ở đầu mỗi chương,
   phần chi tiết gập lại khi dài, in đậm nhãn đầu đoạn và các con số.
   Nạp SAU mọi file thêm chương hoặc bọc THB_BOOK.open (tut-wx, tut-pw, tut-med) để lớp bọc này ở ngoài cùng.
   Thêm chương mới: thêm một dòng vào HB_KEY (g: nhóm, h: một dòng mô tả ngắn, k: 2–3 ý chính, **chữ** để in đậm).
   Chương không có trong HB_KEY vẫn hiện, nằm ở nhóm "Khác", không có khung Điều cần nhớ. */
const HB_GRP=[   // [khóa, tên nhóm, icon pixel (uIc)]
  ['start','Bắt đầu','leaf'],['cats','Gacha và mèo','gacha'],['trip','Viễn chinh và tiến độ','map'],['wx','Thời tiết và sức khỏe','sun'],
  ['pw','Điện năng','bolt'],['home','Nhà cửa','house'],['fun','Hoạt động thêm','sparkle'],['net','Chơi cùng bạn','town'],['set','Cài đặt','gear'],['etc','Khác','book']];
const HB_KEY={
  start:{g:'start',h:'Vòng chơi 10 phút',k:['Khoảng **10 phút** ghé một lần: nhận viễn chinh, cho ăn, vuốt ve.','Xu 🪙 mua mọi thứ; vé 🎟 quay một lượt gacha.','Game **tự lưu**, không cần bấm lưu.']},
  room:{g:'start',h:'Xem phòng, vuốt ve',k:['Chạm **một lần** vào mèo: vuốt ve (10 phút/bé, xu = số sao).','Chạm **hai lần** liền: khung nhìn đi theo bé.','Kéo để xem khắp phòng; ＋ － hoặc Ctrl + lăn để phóng to.']},
  stats:{g:'start',h:'Độ no, năng lượng, độ vui',k:['**Độ no dưới 20**: bé đói, không đi viễn chinh được.','Mỗi chuyến viễn chinh tốn **năng lượng**; ở nhà hồi khoảng 1 điểm/phút.','**Độ vui** nhân xu viễn chinh từ ×0,8 tới ×1,2.']},
  feed:{g:'start',h:'Mua vào kho thức ăn, đổ vào bát',k:['Bấm **Cho ăn** → chọn món → game gợi ý số suất vừa đủ.','Nhà nhiều phòng: bấm **🍽️ Cho cả nhà ăn uống** là xong mọi phòng.','Bé ăn xong một suất thì **cảm ơn 4 xu**.','Thiếu suất thì có bé nhịn: **mua thêm bát**.']},
  water:{g:'start',h:'Rót nước cho bát nước',k:['Bấm **💧 Cho uống** cạnh nút Cho ăn; nước phải mua, mỗi chai một lượt.','Bé tự đi uống khi nước **dưới 60**.','Máy lọc nước chỉ rót nước **có sẵn trong Túi đồ**.']},
  mini:{g:'fun',h:'Sảnh các trò chơi nhỏ kiếm xu',k:['Nút **🎮 Minigame** ở hàng nút dưới tab Phòng (phím **M**) mở sảnh mọi trò chơi nhỏ.','Mỗi trò có **vài ván có thưởng** mỗi ngày, đổi lúc 0 giờ; bỏ ván giữa chừng thì mất lượt.','Hết lượt vẫn chơi vui được, chỉ không có thưởng.']},
  match:{g:'fun',h:'Minigame lật thẻ kiếm xu',k:['Từ **cấp 2**, 🎮 Minigame › 🎴 Ghép đôi: lật hai thẻ, tìm hai mặt mèo giống nhau.','Mỗi ngày **10 ván có thưởng**; bỏ ván giữa chừng thì mất lượt.','Càng ít lần lật sai càng nhiều sao và xu.']},
  play:{g:'fun',h:'Cần câu lông vũ, đèn laser',k:['Từ **cấp 2**, nút 🧶 Chơi với bé trên tab Phòng, mỗi lượt 20 giây.','Bé vồ trúng: **+6 tới +8 độ vui**, 10 phút/bé một lần.','Bé mệt, đang ngủ, đang ăn thì không chơi.']},
  bed:{g:'home',h:'Cho bé ngủ hồi năng lượng',k:['**Chạm vào ổ** trong phòng → Cho ngủ.','Ngủ ổ hồi năng lượng **nhanh 2,5–5 lần**.','Cần bé dậy sớm: **Đuổi ra** hoặc Đánh thức.']},
  gacha:{g:'cats',h:'Tỉ lệ và bảo hiểm',k:['**'+GACHA_COST.toLocaleString('vi-VN')+' xu hoặc 1 vé** một lượt; 5★ chỉ 1%.','**10 lượt** chắc chắn có từ 4★.','**40 lượt** chắc chắn có 5★; tab Gacha ghi còn bao nhiêu.']},
  trait:{g:'cats',h:'Nhãn xanh, hồng, vàng',k:['Số thuộc tính = số sao.','**Xanh** tốt, **hồng** tật xấu, **vàng** độc quyền.','Chạm vào nhãn để đọc tác dụng.']},
  detail:{g:'cats',h:'Mọi thứ về một bé',k:['**Chạm vào thẻ mèo** để mở.','Có hồ sơ, chỉ số, thuộc tính, phòng hợp; nút **👗 Tủ đồ** để đeo phụ kiện.','Đổi tên, chuyển phòng, phóng sinh ở cuối.']},
  five:{g:'cats',h:'Màn xuất hiện, hoạt ảnh, trang phục hiếm',k:['Mỗi 5★ có **màn xuất hiện riêng** và hành động riêng trong phòng.','Khoảng **10%** ra trang phục hiếm: sao 7 màu, thuộc tính riêng.','Màu lông hiếm chỉ có ở giống thật, luôn 4★.']},
  cats:{g:'cats',h:'Đổi phòng, phóng sinh',k:['Tab **Mèo**: lọc, sắp xếp, kéo thẻ để đổi phòng.','Hết chỗ thì bé vào **Phòng chờ** (−10 độ vui).','Phóng sinh cho xu theo sao; 4★–5★ được hỏi lại.']},
  bond:{g:'cats',h:'Tim, mèo trùng',k:['Chăm bé để lên **tim** (tối đa 5); mỗi tim **+4% xu** viễn chinh.','Tối đa **40 điểm/ngày** từ chăm sóc.','Mèo trùng loài: **Kết thân** thay vì phóng sinh.']},
  train:{g:'cats',h:'Bỏ tật xấu, học thói quen tốt',k:['Bé từ **3 tim** học bỏ một tật xấu, chọn 1 trong 3 thói quen tốt.','Tối đa **3 lần** mỗi bé (3, 4, 5 tim); học **4–8 giờ**, tốn xu theo sao.','Đang học bé vẫn **đi viễn chinh** được.']},
  compat:{g:'cats',h:'Bé nào hợp phòng, món nào',k:['**♥ Rất hợp**, **✓ Hợp**, không dấu là bình thường, **! Không hợp**.','Nút **✨ Xếp gợi ý** ở tab Mèo xếp cả đàn cho vui nhất.','Tab Phòng ghi sẵn **nên cho phòng này ăn, uống gì**.']},
  album:{g:'cats',h:'Mọi bé từng gặp',k:['Mọi giống và mèo trang phục đã gặp.','Chạm để xem các màu lông, trang phục.','Bé 5★ có nút **xem lại màn xuất hiện**.']},
  acc:{g:'cats',h:'Mũ, khăn, áo, giày tất',k:['Từ **cấp 4**, mua ở **🛍 Shop đồ** (Cửa hàng › Phụ kiện), đeo ở màn chi tiết mèo › **👗 Tủ đồ**.','Mỗi bé đeo một món ở mỗi ô **đầu, cổ, áo, chân**; tổng tối đa **+3 độ vui**.','Tháo ra thì món về kho phụ kiện, đeo cho bé khác được.']},
  trip:{g:'trip',h:'Nguồn xu chính',k:['Chọn ô → điểm đến → chạm vào bé; bé cần **độ no trên 20** và đủ năng lượng.','Đang rảnh thì đi **Sân sau 3 phút**; bận thì chọn chuyến dài.','Bấm **🔁 Nhận và gửi lại** để cho mọi bé đi tiếp một lượt.','Ô viễn chinh mở thêm ở **cấp 3, 5, 7, 9**.']},
  story:{g:'fun',h:'Chuyện về ngôi nhà có đèn vàng',k:['Bấm nút **📖 Truyện** dưới tab Phòng (phím **S**) để mở Sổ truyện.','Mỗi chương có **3 mục tiêu**; xem cảnh kết rồi bấm **Nhận thưởng**.','**8 kỷ vật** của bà vào Kho đồ, đặt trong phòng như nội thất.']},
  tripev:{g:'trip',h:'Bé nhắn tin hỏi ý bạn',k:['Chuyến **từ 10 phút** đôi khi có tin nhắn 💬: chọn **an toàn** hoặc **liều**.','Thuộc tính hợp tình huống **+15%** cơ hội khi liều; không hợp −15%.','Không chọn thì bé **tự chọn cách an toàn**.']},
  loot:{g:'trip',h:'Kỷ vật bé nhặt ở mỗi nơi',k:['Mỗi chuyến có cơ hội nhặt **một kỷ vật** của nơi vừa đến; chuyến dài dễ nhặt hơn.','Món **chưa có** dễ ra hơn món đã có.','**Đủ bộ** một nơi: đi nơi đó **+5% xu** và nhận một món trang trí.']},
  supply:{g:'trip',h:'Chuẩn bị trước chuyến đi',k:['Màn chọn mèo ghi **thời tiết điểm đến** và tỉ lệ thành công.','Trời xấu thì bé có thể **rút lui sớm** hoặc bị thương nhẹ, nhưng luôn về nhà.','Mang **vật phẩm sinh tồn** (tối đa 4 loại) để giảm rủi ro.']},
  level:{g:'trip',h:'Lộ trình mở khóa',k:['Mọi việc đều cho kinh nghiệm; cấp tối đa **18**.','**Bấm ô Cấp** trên cùng để xem mỗi cấp mở gì.','Thứ đã mở thì không khóa lại.']},
  quest:{g:'trip',h:'Việc mỗi giờ, mỗi ngày',k:['**2 nhiệm vụ mỗi giờ**, **3 nhiệm vụ mỗi ngày**.','Quên nhận vẫn được **cộng tự động**.','Chạm **khách lạ** chạy qua phòng để lấy xu, có khi có vé.']},
  wish:{g:'trip',h:'Bong bóng 💭',k:['Bé hiện 💭: muốn được vuốt ve, thèm một món, hoặc muốn xem bạn bắt khách lạ.','Làm đúng trước khi hết giờ: **xu và +8 độ vui**.','Hết giờ thì thôi, **không bị phạt**.']},
  orders:{g:'trip',h:'Hàng xóm nhờ rau, cá, suất ăn',k:['Từ **cấp 4**, xem ở 📜 Nhiệm vụ › **Đơn hàng**; **3–4 đơn mỗi ngày**, đổi lúc 0 giờ.','Cần rau vườn, cá ngừ, cá hồi hoặc suất ăn trong kho; đủ hàng thì bấm **Giao hàng**.','Được **xu** theo cấp, đôi khi **1 vé**; đơn chưa giao thì thôi, không bị phạt.']},
  checkin:{g:'trip',h:'Quà 7 ngày',k:['Mỗi ngày bấm **Điểm danh** trong bảng 📜 Nhiệm vụ.','**Ngày 7 có 3 vé**.','Bỏ lỡ một ngày thì về Ngày 1.']},
  ach:{g:'trip',h:'Mục tiêu lâu dài',k:['Hơn 100 thành tựu, mỗi cái **30 xu**.','Tự cộng, **không cần bấm nhận**.','Xem tiến độ ở tab 🏆.']},
  contest:{g:'trip',h:'Mỗi ngày một chủ đề',k:['Từ **cấp 6**, gửi bé **trước 21 giờ**.','Điểm chốt **lúc gửi**: chăm bé tốt rồi hãy gửi.','Bấm **✨ Chọn giúp** để game chọn đội mạnh nhất.']},
  weather:{g:'wx',h:'Đổi mỗi 5 giờ',k:['Từ **cấp 2**. Thời tiết **đổi mỗi 5 giờ**, mỗi mùa một ngày.','Bấm **ô thời tiết** trên cùng để mở Sách khí hậu.','Ô có dấu **⚠** là trời sắp xấu.']},
  climate:{g:'wx',h:'Nhiệt độ từng phòng',k:['Dòng **🌡** dưới nút Cho ăn cho biết phòng lạnh hay nóng.','Mùa đông phòng trong nhà **11–15°C**: cần sưởi.','Phòng ngoài trời chịu thời tiết **mạnh nhất**.']},
  climstat:{g:'wx',h:'Các con số có nghĩa gì',k:['Dễ chịu: **20–26°C**, độ ẩm **35–65%**.','Bé **dưới 16°C** thì lạnh, **trên 28°C** thì nóng (tính theo nhiệt độ bé cảm thấy).','Phòng thoải mái **từ 40** bé tự hồi sức khỏe, **từ 60** bé ốm khỏi dần.']},
  climfix:{g:'wx',h:'Lạnh, nóng, ướt thì làm gì',k:['Lạnh: **tắt quạt**, đặt máy sưởi, rèm giữ nhiệt.','Nóng: **tắt sưởi**, đặt quạt, rót nước.','Ướt: **mái che**, rèm chắn mưa, máy sấy lông.']},
  health:{g:'wx',h:'Sức khỏe, nước, trạng thái',k:['Ngoài độ no, năng lượng, độ vui, mèo còn có **Sức khỏe ❤️**, **Nước 💧**, **Độ thoải mái**.','Nhãn trạng thái (🥶 🥵 💦 🤒…) trên thẻ mèo cho biết bé đang bị gì.','Lúc bạn vắng, bé **không tụt quá sâu**, không ốm mới.']},
  disease:{g:'wx',h:'16 bệnh và chấn thương',k:['Từ **cấp 3**; bệnh chỉ phát sinh **lúc đang mở game**.','Bệnh nhẹ **tự khỏi** khi bé nghỉ ở phòng dễ chịu, đủ nước.','Bệnh nghiêm trọng (🔴) **chỉ bệnh viện chữa được**.']},
  medshop:{g:'wx',h:'Thuốc, bệnh viện, đồ bảo hộ',k:['Nút **🏥 Nhà thuốc** ở thanh bên trái.','Mỗi lần ốm dùng thuốc điều trị **tối đa 2 lần**; bệnh viện **chắc chắn khỏi** sau 60 phút.','Thiếu xu vẫn được nhận: **quỹ cứu trợ**.']},
  stray:{g:'wx',h:'Đừng bỏ bê quá lâu',k:['Từ **cấp 4**: vừa đói vừa buồn khoảng **6 giờ** thì một bé bỏ đi.','Bé đi lạc chỉ là tạm thời, **đưa về được**.','Đưa về: nhờ bé khác **đi tìm** hoặc đặt **bát mồi**.']},
  care:{g:'wx',h:'Cứu bé đang nguy kịch',k:['Bé nguy kịch quá **10 phút** thì có cảnh báo; bấm **Đã đọc cảnh báo** để bắt đầu **24 giờ** cứu hộ.','Cho ăn, uống, nghỉ chỗ dễ chịu; mỗi đợt có **một lần chăm sóc khẩn cấp miễn phí**. Bệnh nặng thì nhập viện.','Hết 24 giờ mà bé vẫn nguy kịch thì bé qua đời, được ghi vào **Album tưởng niệm**.']},
  power:{g:'pw',h:'Pin và cách sạc',k:['Thiết bị điện chạy **pin**; hết pin thì ngừng chạy.','Chạm vào máy → **🔌 Sạc** ở ổ điện cùng phòng, trả xu.']},
  solar:{g:'pw',h:'Giảm 50% phí sạc',k:['Từ **cấp 6**, chỉ lắp ở **Ban công** hoặc **Sân thượng**.','Bộ lưu trữ đủ điện thì sạc **giảm 50%**.','Ban đêm **không tạo điện**, trời mưa tạo rất ít.']},
  outage:{g:'pw',h:'Mưa giông có thể mất điện',k:['Sét đánh: cả nhà **mất điện 15 phút**.','Mèo **hoảng sợ**, mất độ vui dần.','Làm dịu: **vuốt ve**, đèn khẩn cấp, ổ ngủ, máy phát.']},
  generator:{g:'pw',h:'Điện dự phòng ở tầng hầm',k:['Từ **cấp 14**, chỉ đặt ở **Tầng hầm**.','Tự bật khi mất điện; nhớ **sạc bằng xu** trước.','Máy mini không đủ cho cả 15 phút.']},
  shop:{g:'home',h:'Phòng và nội thất',k:['**17 phòng**, phòng sau chứa nhiều mèo hơn.','Độ vui từ nội thất **tối đa +35** mỗi phòng.','Mỗi loại đồ chỉ tính hiệu ứng **một lần**.']},
  edit:{g:'home',h:'Kéo thả đồ',k:['Bấm **✏️ Sắp xếp đồ** ở tab Phòng.','Chạm một món để **xoay, cất vào Kho đồ, xóa** (hoàn 25%).','Trụ cào giảm khả năng **sofa bị cào**.']},
  wp:{g:'home',h:'Trang trí phòng theo ý',k:['Từ **cấp 6**, Cửa hàng › **Tường và sàn**: mua kiểu tường, kiểu sàn của phòng khác hoặc mẫu màu mới.','Mua **một lần**, dùng cho mọi phòng; kiểu gốc của mỗi phòng luôn miễn phí.','Bấm **Xem thử trong phòng** để xem trước khi mua.']},
  roomup:{g:'home',h:'Thêm chỗ, mạnh hơn',k:['Từ **cấp 10**, mỗi phòng nâng được **3 cấp phòng**.','Mỗi cấp phòng **+1 chỗ** và tăng lợi ích của phòng.','Nâng trọn một phòng tốn khoảng **1,4 lần** giá phòng.']},
  setb:{g:'home',h:'Đặt đủ bộ, thêm lợi ích',k:['Đặt **đủ mọi món** của một bộ trong **cùng một phòng**.','Độ vui của trọn bộ cộng **ngoài mức tối đa +35**.','Món hỏng hoặc cất vào Kho đồ thì **mất trọn bộ**.']},
  garden:{g:'home',h:'Trồng rau, nuôi cá',k:['Từ **cấp 4**, chỉ đặt ở phòng ngoài trời hoặc Nhà kính.','**Nhớ tưới**: đất khô lâu thì cây chết.','Nấu rau thành **suất ăn miễn phí**.']},
  photo:{g:'fun',h:'Sổ sticker',k:['Từ **cấp 2**, nút 📷 góc trên phải khung phòng.','Chụp đúng khoảnh khắc: **sticker +20 xu**, đủ trang **+1 vé**.','Ảnh chỉ ở máy này: **tải về** để giữ lâu.']},
  event:{g:'fun',h:'Lễ theo lịch thật',k:['Từ **cấp 3**: Tết, Tình nhân, Hoa xuân, Thiếu nhi, Đoan Ngọ, Hè biển, Ngày của mèo, Trung thu, Halloween, Giáng sinh.','Tiền sự kiện đổi **món và phụ kiện độc quyền**, vé, đồ theo mùa giá rẻ.','Hết sự kiện, tiền còn lại thành **2 xu mỗi đồng**.']},
  visit:{g:'fun',h:'Nhận nuôi miễn phí',k:['Từ **cấp 5**, bé lạ ghé tối đa **4 lượt mỗi ngày**.','**Vuốt ve, mời ăn** để làm quen (đủ 100 điểm).','Bé muốn ở lại: **Nhận nuôi** hoặc để bé đi.']},
  net:{g:'net',h:'Máy chủ chung',k:['Lần đầu vào đặt **tên**.','Tiến độ được lưu cả trên **máy chủ**.','Quà của quản trị viên tới trong vòng **nửa phút**.']},
  xfer:{g:'net',h:'Đổi máy giữ tiến độ',k:['Máy cũ: Cài đặt › **Chuyển sang máy khác** → mã 8 ký tự.','Mã **dùng một lần**, hết hạn sau **10 phút**.','Tạo sẵn **mã khôi phục** phòng khi mất máy.']},
  friend:{g:'net',h:'Ghé nhà, việc chung, sổ tem',k:['Từ **cấp 3**, nút 👥 Bạn bè ở hàng nút dưới tab Phòng.','Ghé mỗi nhà **một lần mỗi ngày**: xu và một tem; **5 tem** đổi được vé và xu.','**Việc chung** mỗi tuần: cứ chơi là góp được, cả nhóm đạt mốc thì cùng nhận xu và vé.']},
  settings:{g:'set',h:'Giao diện, nhạc nền',k:['Giao diện **Trầm dịu**, **Tối** hoặc **Theo hệ thống**; **cỡ hạt cườm**.','**Nhạc nền** bật sẵn; tắt bằng nút 🎵 hoặc trong Cài đặt.','Chuyển máy, Sổ tay, thông báo cũng ở đây.']}
};
(()=>{
  const RK='meoxu_hbread';
  const rd=()=>{try{return JSON.parse(localStorage.getItem(RK))||{}}catch(e){return {}}};
  const mark=id=>{try{const o=rd();if(o[id])return;o[id]=1;localStorage.setItem(RK,JSON.stringify(o))}catch(e){}};
  const pages=()=>TUT_TEXT.book.pages.filter(p=>!p.net||(typeof NET!=='undefined'&&NET.on));
  const T=s=>esc(TUT.fill(s));
  const ic=h=>emo(typeof uEmo==='function'?uEmo(h):h);   // emoji: có icon pixel thì đổi, không có thì bỏ (Sổ tay vẽ sau modal nên tự đổi)
  const md=s=>ic(T(s).replace(/\*\*(.+?)\*\*/g,'<b>$1</b>'));
  const strip=s=>String(s).normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/đ/g,'d').replace(/Đ/g,'D').toLowerCase();
  // CSS: css/settings.css (phần Sổ tay)
  // in đậm nhãn đầu đoạn ("Phòng lạnh (dưới 20°C): …") và các con số có đơn vị, chỉ trong nút chữ nên không làm hỏng HTML
  const NUM=/([+−\-]?\d[\d.,]*\s?(?:–\s?\d[\d.,]*\s?)?(?:%|°C|xu|vé|phút|giờ|ngày|lượt|chai|suất|điểm|tim|bé|lần|cổng|tấm)(?![\p{L}]))|(cấp \d+)/gu;
  function deco(el){
    el.querySelectorAll(':scope>p').forEach(p=>{
      const f=p.firstChild;
      if(f&&f.nodeType===3){const m=f.nodeValue.match(/^([^.:!?]{2,48}):\s/);
        if(m){const b=document.createElement('b');b.className='hb-lead';b.textContent=m[1];const r=f.nodeValue.slice(m[0].length);f.nodeValue=r.charAt(0).toUpperCase()+r.slice(1);p.insertBefore(b,f)}}
      const w=document.createTreeWalker(p,NodeFilter.SHOW_TEXT),L=[];let n;while((n=w.nextNode()))if(!n.parentElement.closest('b'))L.push(n);
      L.forEach(t=>{const s=t.nodeValue;NUM.lastIndex=0;if(!NUM.test(s))return;
        const sp=document.createElement('span');sp.innerHTML=esc(s).replace(NUM,x=>'<b class="hb-n">'+x+'</b>');t.replaceWith(...sp.childNodes)});
    });
  }
  function index(bk){
    const g=bk.querySelector('.thb-grid');if(!g)return;
    const list=pages(),by={};let R=rd();
    // lần đầu mở: mọi chương đang có coi như đã thấy; về sau chương mới mở khóa (thời tiết, Nhà thuốc…) mới có nhãn MỚI
    if(!R._){R={_:1};list.forEach(p=>R[p.id]=1);try{localStorage.setItem(RK,JSON.stringify(R))}catch(e){}}
    list.forEach((p,i)=>{const k=(HB_KEY[p.id]&&HB_KEY[p.id].g)||'etc';(by[k]=by[k]||[]).push([p,i])});
    const btn=([p,i])=>{const K=HB_KEY[p.id],txt=strip(p.t+' '+(K?K.h+' '+K.k.join(' '):'')+' '+(p.p||[]).join(' '));
      return '<button class="thb-chapter" data-q="'+esc(txt)+'" onclick="THB_BOOK.chapter('+i+')"><span class="thb-icon" aria-hidden="true">'+T(p.ic)+'</span>'+
        '<span class="hb-tx"><span class="thb-label">'+T(p.t)+(R[p.id]?'':'<span class="hb-new">MỚI</span>')+'</span>'+(K?'<span class="hb-h">'+T(K.h)+'</span>':'')+'</span></button>'};
    const html='<label class="hb-qw">'+uIc('book',16)+'<input class="hb-q" type="search" placeholder="Tìm trong Sổ tay (ví dụ: lạnh, vé, sạc)" aria-label="Tìm trong Sổ tay" oninput="HB_find(this.value)"></label>'+
      HB_GRP.filter(([k])=>by[k]).map(([k,n,c])=>'<section class="hb-grp"><h4 class="hb-sec">'+uIc(c,16)+esc(n)+'</h4><div class="thb-grid">'+by[k].map(btn).join('')+'</div></section>').join('')+
      '<p class="hb-none u-sub" hidden>Không tìm thấy chương nào.</p>';
    const w=document.createElement('div');w.className='hb-idx';w.innerHTML=ic(html);g.replaceWith(w);
  }
  window.HB_find=function(q){
    const s=strip(q).trim(),bk=document.querySelector('#mbox .hb-idx');if(!bk)return;let any=0;
    bk.querySelectorAll('.hb-grp').forEach(gr=>{let n=0;gr.querySelectorAll('.thb-chapter').forEach(b=>{const ok=!s||s.split(/\s+/).every(w=>b.dataset.q.includes(w));b.style.display=ok?'':'none';if(ok)n++});gr.style.display=n?'':'none';any+=n});
    bk.querySelector('.hb-none').hidden=!!any;
  };
  function chapter(bk,p){
    mark(p.id);
    const pg=bk.querySelector('.thb-page');if(!pg)return;
    if(!p.html)deco(pg);
    const K=HB_KEY[p.id];if(!K)return;
    const box=document.createElement('div');box.className='hb-key';
    box.innerHTML='<h4>'+uIc('star',16)+' Điều cần nhớ</h4><ul>'+K.k.map(s=>'<li>'+md(s)+'</li>').join('')+'</ul>';
    pg.before(box);
    const long=(p.html?pg.textContent.length:(p.p||[]).join('').length)>500;
    const d=document.createElement('details');d.className='hb-more';if(!long)d.open=true;
    d.innerHTML='<summary>'+uIc('scroll',16)+' Đọc chi tiết đầy đủ</summary>';
    pg.before(d);d.appendChild(pg);
  }
  const open0=THB_BOOK.open;
  THB_BOOK.open=function(id){
    open0.apply(this,arguments);
    const bk=document.querySelector('#mbox .thb-book');if(!bk)return;
    const p=id&&pages().find(x=>x.id===id);
    if(p)chapter(bk,p);else index(bk);
  };
  // nút chương gọi THB_BOOK.chapter; bản gốc gọi thẳng open bên trong nên bỏ qua mọi lớp bọc (trang Nước uống từng hiện trống)
  THB_BOOK.chapter=function(i){const p=pages()[i];THB_BOOK.open(p&&p.id)};
})();
