"use strict";
/* ============ THẾ GIỚI SỐNG ĐỘNG: BONG BÓNG THOẠI & BẢN TIN CON NGÕ (v1.2.17) ============
   - Bong bóng thoại tự nhiên trong phòng (lvWorldDrawBubbles, bọc sau drawParts).
   - Tiêu đề nhật báo theo ngày Việt Nam (lvWorldHeadline, thuần túy, an toàn trước khi DOM sẵn sàng).
   - Bản tin con ngõ (openBulletin): cửa sổ chung uwOpen, tóm tắt trong ngày (Lời dặn, Món may mắn, Việc nên làm),
     nút tắt sang Sổ truyện, Trận chiến, Tâm sự; tự hiện một lần mỗi ngày (giờ Việt Nam) khi game rảnh. */

const LVW_BUB_KEY = 'meoxu_lwbub_v1';
const LVW = {
  bubOn: (() => { try { return localStorage.getItem(LVW_BUB_KEY) !== '0'; } catch (e) { return true; } })(),
  active: null,
  nextAt: 0,
  lastUid: null,
  lastRoom: null,
};

/* ---------- câu thoại ngắn trong phòng (mọi câu <= 26 ký tự) ---------- */
const LVW_LINES = {
  rain: [
    'Mưa tí tách êm quá~',
    'Nghe mưa rơi buồn ngủ ghê',
    'Trời mưa nằm ổ là nhất!',
    'Ướt lông mất thôi meo',
    'Mưa này ăn cá nóng mới đã',
  ],
  cold: [
    'Lạnh quá, rúc chăn thôi~',
    'Mũi lạnh ngắt rồi meo!',
    'Chỗ nào ấm nhất phòng nhỉ?',
    'Xù lông giữ ấm mới được',
    'Nhớ bếp sưởi của bà quá',
  ],
  hot: [
    'Nóng quá, phơi bụng thôi~',
    'Cho xin ngụm nước mát!',
    'Sàn gạch mát rượi luôn',
    'Quạt quay vù vù thích ghê',
    'Nắng gắt quá đi mất meo',
  ],
  wind: [
    'Gió thổi râu rung rinh~',
    'Chuông gió kêu lanh canh!',
    'Sương dày ghê, không thấy cổng đâu',
    'Lông bay tơi tả rồi kìa',
  ],
  ideal: [
    'Trời đẹp quá, đi dạo thôi!',
    'Nắng thơm mùi cỏ mèo~',
    'Hôm nay thấy nhẹ nhõm ghê',
    'Gió mát rười rượi luôn',
  ],
  morning: [
    'Chào buổi sáng chủ nhà~',
    'Nắng sớm chiếu ấm quá!',
    'Vươn vai cái đã rồi đòi ăn',
    'Sáng nay ăn món gì nhỉ?',
  ],
  noon: [
    'Giờ ngủ trưa tới rồi~',
    'Nắng trưa êm ru luôn',
    'Lăn một vòng phơi nắng',
    'Ngáp một cái thật dài…',
  ],
  evening: [
    'Nắng chiều vàng cả hiên rồi',
    'Tới giờ đèn vàng bật rồi!',
    'Chiều mát rượi thích quá~',
    'Chờ bữa tối thơm phức!',
  ],
  night: [
    'Đêm yên ả quá đi mất~',
    'Đếm sao ngoài cửa sổ…',
    'Mắt sáng quắc trong đêm!',
    'Đêm rồi, tới giờ tớ đi tuần',
  ],
  hungry: [
    'Bụng kêu rột rột rồi…',
    'Thèm cá quá chủ nhà ơi!',
    'Bát cơm đâu rồi nhỉ?',
    'Đói meo cả râu rồi nè~',
    'Cho xin thêm hạt đi mà!',
  ],
  sleepy: [
    'Mí mắt díu lại rồi…',
    'Buồn ngủ quá, ai tắt đèn đi',
    'Nằm cuộn tròn một giấc~',
    'Năm phút nữa thôi mà',
  ],
  happy: [
    'Rừ rừ… thích quá đi~',
    'Nhà này nhiều chỗ nằm ghê!',
    'Chủ nhà gãi cằm chuẩn nhất',
    'Vui muốn nhảy cẫng lên!',
    'Hôm nay được ăn hai bữa cá',
  ],
  social: [
    'Chào bạn, chơi chung nhé!',
    'Hít hà… mùi cá khô kìa!',
    'Ngồi sát lại cho ấm nào~',
    'Đi xa về có gì kể nghe đi!',
    'Đuôi cậu chạm mũi mình kìa',
  ],
  storyEarly: [
    'Nhà có tiếng người lại rồi',
    'Đài cũ hát nghe vui tai!',
    'Đầu ngõ hôm nay yên bình',
    'Tấm chăn vá êm thật đấy~',
  ],
  storyMid: [
    'Đèn vàng sáng đẹp quá!',
    'Cả ngõ rộn rã hẳn lên~',
    'Đội băng đô đỏ đỉnh thật!',
    'Hương cỏ mèo thơm cả phố',
  ],
  storyLate: [
    'Hoa biển Đảo Mèo nở kìa!',
    'Nhớ chuyến tàu ra khơi quá',
    'Bốn mùa ở đây thật êm~',
    'Rồng Hải Đăng đang canh đó',
  ],
  storySky: [
    'Ngắm sao trên mái hiên~',
    'Nhớ chuyến bay lên mây!',
    'Khí cầu mèo bay đỉnh quá',
    'Dù đèn lồng rơi đẹp ghê~',
    'Chuông sao kêu trong quá!',
    'Lão Cáo đeo băng đô ngầu!',
    'Mèo mây ghé uống trà kìa!',
  ],
  heart: [
    'Có chuyện muốn tâm sự nè~',
    'Lại đây ngồi, tớ kể cái này',
    'Tớ để dành chỗ nắng cho chủ nhà',
    'Chủ nhà ngồi yên, tớ nằm lên đùi',
    'Giữ bí mật nhỏ này nhé~',
    'Hồi mới về, tớ trốn gầm ghế cả ngày',
    'Chủ nhà đi đâu cũng về sớm nhé',
  ],
};

/* ---------- tiêu đề nhật báo & tâm trạng theo ngày VN (thuần túy) ---------- */
const LVW_HEADLINES = [
  { tag: 'Bản tin sáng', text: 'Nắng vàng trải mật đầu ngõ, đàn mèo đồng loạt phơi bụng.', mood: 'Thư thái & ấm áp', icon: '☀️' },
  { tag: 'Tiêu điểm ngõ', text: 'Khóm cỏ mèo trước hiên tỏa hương khiến ba bé hàng xóm lạc lối.', mood: 'Rộn ràng vui tươi', icon: '🌿' },
  { tag: 'Góc ẩm thực', text: 'Mùi cá nướng bay dọc khu phố, tốc độ chạy về bếp tăng kỷ lục.', mood: 'Hào hứng ăn ngon', icon: '🐟' },
  { tag: 'Nhịp sống chậm', text: 'Hội nghị ngủ trưa trên ghế mây diễn ra trong im lặng tuyệt đối.', mood: 'Êm đềm lười biếng', icon: '💤' },
  { tag: 'Tin hải cảng', text: 'Gió đông nam thổi nhẹ, chuông gió vỏ ốc ngân vang suốt buổi sáng.', mood: 'Khoáng đạt bay bổng', icon: '⚓' },
  { tag: 'Phóng sự nhanh', text: 'Một chiếc lá khô rơi giữa sân gây ra cuộc rượt đuổi kéo dài năm phút.', mood: 'Hiếu động tinh nghịch', icon: '🍂' },
  { tag: 'Bản tin đèn vàng', text: 'Ánh đèn bão trước hiên tối nay sáng ấm hơn thường lệ hai phần.', mood: 'Bình yên sum vầy', icon: '🏮' },
  { tag: 'Chuyện sân vườn', text: 'Đàn bướm ghé thăm chậu hoa giấy, cả xóm mèo dựng tai theo dõi.', mood: 'Tò mò rạng rỡ', icon: '🦋' },
  { tag: 'Ghi chép ngõ nhỏ', text: 'Đài cát-sét cũ lại phát bản tin nắng đẹp bất chấp mây kéo ngang trời.', mood: 'Hoài niệm ấm lòng', icon: '📻' },
  { tag: 'Điểm tin xóm', text: 'Lão Cáo quét sạch lá đầu ngõ từ tờ mờ sáng rồi lặng lẽ pha trà.', mood: 'Ấm áp nghĩa tình', icon: '🍵' },
  { tag: 'Vòng quanh phố', text: 'Bác Mướp vừa bào xong chiếc bậc gỗ mới, thơm nức mùi gỗ mít.', mood: 'Chăm chỉ khéo léo', icon: '🪵' },
  { tag: 'Tin văn nghệ', text: 'Dàn hợp xướng rừ rừ đạt độ đồng thanh cao nhất từ đầu tháng tới nay.', mood: 'Ngọt ngào êm ái', icon: '🎵' },
  { tag: 'Chuyện bốn mùa', text: 'Mây trắng trôi chậm trên mái ngói, thời tiết lý tưởng để vuốt ve mèo.', mood: 'Dịu dàng thư giãn', icon: '☁️' },
  { tag: 'Bản tin trưa', text: 'Cuộc thi ai cuộn tròn gọn nhất trên tấm chăn vá kết thúc hòa cả làng.', mood: 'Đáng yêu hết nấc', icon: '🧶' },
  { tag: 'Tin đặc biệt', text: 'Bé Bún tuyên bố đã lớn thêm một đốt chân sau khi ăn xong hai bát cơm.', mood: 'Hồn nhiên vui nhộn', icon: '🐾' },
  { tag: 'Sổ tay ngõ cũ', text: 'Bóng nắng vẽ vệt dài ngang sàn gỗ, ba bé mèo nằm xếp hàng ngay ngắn.', mood: 'An nhiên chậm rãi', icon: '🌤️' },
  { tag: 'Tin cuối chiều', text: 'Tiếng xe đạp leng keng đi ngang cổng, cả nhà đồng loạt ngó qua rèm.', mood: 'Sôi nổi hiếu kỳ', icon: '🔔' },
  { tag: 'Góc kỷ niệm', text: 'Trang album mới vừa thêm một tấm ảnh có tới bốn cái đuôi lọt khung hình.', mood: 'Gắn kết thân thương', icon: '📷' },
  { tag: 'Bản tin đêm', text: 'Ánh trăng rọi xuống mái hiên, tiếng dế rả rích hòa cùng nhịp đồng hồ quả lắc.', mood: 'Tĩnh lặng sâu lắng', icon: '🌙' },
  { tag: 'Tin Đảo Mèo', text: 'Ngoài khơi lặng sóng, cánh hoa biển trước hiên sáng dịu suốt chiều tà.', mood: 'Kỳ diệu thanh bình', icon: '✨' },
  { tag: 'Nhịp đập khu phố', text: 'Đội tuần tra do Mun dẫn đầu xác nhận con ngõ đạt chuẩn an toàn 100%.', mood: 'Vững tâm tin cậy', icon: '🛡️' },
  { tag: 'Góc yêu thương', text: 'Mây vừa phơi lại giỏ khăn cổ thơm mùi nắng, sẵn sàng đón gió chiều.', mood: 'Chu đáo dịu êm', icon: '🎀' },
  { tag: 'Tin viễn chinh', text: 'Các đoàn mèo đi xa báo về đường thoáng, hành lý nặng trĩu quà vui.', mood: 'Phấn khởi hăng say', icon: '🎒' },
  { tag: 'Bản tin sum họp', text: 'Bà gửi lời nhắn cả nhà nhớ giữ ấm và chia đều phần cá ngon cho nhau.', mood: 'Đong đầy yêu thương', icon: '💛' },
];

const LVW_SNACKS = [
  { ic: '🐟', n: 'Cá nục nướng than', note: 'Thơm lừng cả góc hiên, nghe mùi là vểnh tai.' },
  { ic: '🍣', n: 'Súp cá hồi ấm', note: 'Món khoái khẩu giúp cả nhà rừ rừ không dứt.' },
  { ic: '🍥', n: 'Churu kem cá ngừ', note: 'Mở nắp là năm đôi mắt tròn xoe nhìn chằm chằm.' },
  { ic: '🌿', n: 'Bánh thưởng cỏ mèo', note: 'Giòn rụm, ăn xong thích lăn ba vòng giữa thảm.' },
  { ic: '🍱', n: 'Cơm trộn cá bào', note: 'Ăn một bát là đủ sức đi xa cả ngày.' },
  { ic: '🥛', n: 'Sữa ấm mật ong nhạt', note: 'Nhấp một ngụm là râu dính đầy bọt trắng.' },
  { ic: '🍤', n: 'Tôm khô rim nhạt', note: 'Món Nghệ mang về từ bến cảng số bốn.' },
  { ic: '🍲', n: 'Cháo cá thu thảo mộc', note: 'Mây ninh nhỏ lửa, ăn vào ấm bụng cả buổi tối.' },
  { ic: '🍪', n: 'Bánh quy hình dấu chân', note: 'Bé Bún chấm điểm mười trên mười.' },
  { ic: '🍵', n: 'Trà hoa cúc của bà', note: 'Dành riêng cho Chủ nhà nhâm nhi khi ngắm mèo.' },
];

/* ---------- 24 tin hành lang hài hước của Cô Ba Tam Thể ---------- */
const LVW_GOSSIP = [
  'Bác Mướp đóng xong kệ gỗ mới thì phát hiện mình đóng nhầm luôn hộp cơm trưa vào trong hộc tủ.',
  'Sáng nay tôi thấy Mun ngồi nhìn chằm chằm con bướm nhựa suốt hai mươi phút, rồi quay đi giả vờ như đang tuần tra.',
  'Bé Bún hỏi Nghệ rằng biển có mặn vì cá đổ muối xuống không. Nghệ suy nghĩ nghiêm túc tận năm phút mới trả lời được.',
  'Lão Cáo bảo mình không thích đồ ngọt, vậy mà chiều qua tôi bắt gặp ông lén nhấm nháp nửa cái bánh cá ngoài hiên.',
  'Đồng hồ quả lắc hôm nay chạy nhanh ba phút, Xoài nhất quyết cấm chỉnh để cả nhà được ăn tối sớm hơn.',
  'Khói leo lên nóc tủ sách canh đèn rồi ngủ quên mất, làm cả nhà đi tìm suốt mười phút mới thấy cái đuôi thòng xuống.',
  'Chiếc đài cát-sét cũ sáng nay bỗng hát được ba giây nhạc cải lương trước khi quay về đọc dự báo thời tiết nắng đẹp.',
  'Mây xếp hàng ngay ngắn năm chiếc gối bông theo màu sắc, chỉ ba giây sau Bún lao vào biến thành pháo đài gối.',
  'Có chú chim sẻ đậu trên hàng rào hót líu lo, cả dàn mèo nhà mình đồng loạt kêu “ek-ek-ek” như hợp xướng giao hưởng.',
  'Nhà số bảy đầu ngõ vừa trồng chậu húng quế, tôi chỉ ngồi ngắm hộ hai tiếng thôi chứ hoàn toàn không nhìn trộm nhé.',
  'Xoài lén soi gương thử lại chiếc băng đô đỏ, thấy tôi đi ngang liền giả vờ đang lau mặt cực kỳ nghiêm túc.',
  'Bác đưa thư đi ngang cổng còn dừng lại chào tên từng bé mèo nhà mình, nhớ còn rõ hơn cả tên chủ nhà bên cạnh.',
  'Nghệ vừa vẽ bản đồ kho báu mới bằng phấn trắng ngoài sân; đánh dấu chữ X to đùng ngay chỗ đặt hũ cá khô.',
  'Lão Cáo hôm nay chải ria thẳng tắp rồi mới đi quét lá, bảo gác cổng thì phải bảnh.',
  'Mưa phùn vừa tạnh, trên thảm chùi chân xuất hiện bốn hàng dấu chân hoa mai nhỏ xíu dẫn thẳng tới tủ đồ ăn vặt.',
  'Bún tập đếm tới mười bằng hạt thức ăn, nhưng cứ đếm tới ba là ăn mất hạt số một và số hai rồi.',
  'Bác Mướp khoe khẩu súng bắn cá đời mới bắn xa thêm hai mét, Xoài thử bắn thì hạt cỏ mèo mọc đầy bồn hoa trước cổng.',
  'Tối qua trăng tròn vành vạnh, Mun với Khói ngồi đối diện nhau trên mái ngói thi xem ai chớp mắt trước; kết quả cả hai cùng ngủ gật.',
  'Chậu hoa biển Đảo Mèo vừa tỏa sáng nhẹ lúc chập tối làm hai bác đi tập thể dục đứng khen mãi không chịu về.',
  'Mây phát hiện một sợi len vàng thừa trên ghế mây liền đan ngay chiếc nơ tí hon cài lên tai cho Bún.',
  'Hôm nay tôi phỏng vấn thử Lão Cáo về bí quyết quét sân không bụi; ông chỉ đáp một câu: “Quét theo chiều gió.” Quá sâu sắc!',
  'Xoài bảo tớ không hề sợ tiếng sấm, nhưng hễ chớp lóe lên là lại trùng hợp đi kiểm tra xem gầm ghế mây có bụi không.',
  'Đội mèo hàng xóm định sang thách đấu trò vồ lông vũ, nhưng mới thấy Xoài khởi động ba vòng đã xin chuyển sang uống trà giao lưu.',
  'Chủ nhà đi chợ về lại xách thêm con chuột lò xo, tuần này tôi ghi chủ nhà đứng đầu sổ chiều mèo.',
];

/* ---------- tiện ích ngày giờ Việt Nam (UTC+7) ---------- */
function lvWorldClock() {
  if (typeof now === 'function') return now();
  return Date.now();
}
function lvWorldDayNum(t) {
  return Math.floor(((t == null ? lvWorldClock() : t) + 7 * 3600000) / 86400000);
}
function lvWorldVnDate(t) {
  const d = new Date((t == null ? lvWorldClock() : t) + 7 * 3600000);
  const dd = String(d.getUTCDate()).padStart(2, '0');
  const mm = String(d.getUTCMonth() + 1).padStart(2, '0');
  const yy = d.getUTCFullYear();
  return dd + '/' + mm + '/' + yy;
}
function lvWorldVnHour(t) {
  const d = new Date((t == null ? lvWorldClock() : t) + 7 * 3600000);
  return d.getUTCHours();
}
function lvWorldHash(n, salt) {
  let h = ((n | 0) ^ ((salt | 0) * 0x45d9f3b)) >>> 0;
  h = Math.imul(h ^ (h >>> 16), 0x45d9f3b) >>> 0;
  h = Math.imul(h ^ (h >>> 16), 0x45d9f3b) >>> 0;
  return (h ^ (h >>> 16)) >>> 0;
}

/* ---------- 1. TIÊU ĐỀ NHẬT BÁO HÀNG NGÀY (thuần túy, gọi được trước DOM ready) ---------- */
function lvWorldHeadline(t) {
  const dayNum = lvWorldDayNum(t);
  const idx = lvWorldHash(dayNum, 11) % LVW_HEADLINES.length;
  const h = LVW_HEADLINES[idx];
  return { tag: h.tag, text: h.text, mood: h.mood, icon: h.icon };
}

/* ---------- 2. BONG BÓNG THOẠI TỰ NHIÊN TRONG PHÒNG ---------- */
function lvWorldSetBubbles(on) {
  LVW.bubOn = !!on;
  if (!LVW.bubOn) LVW.active = null;
  try { localStorage.setItem(LVW_BUB_KEY, LVW.bubOn ? '1' : '0'); } catch (e) {}
  const btn = typeof document !== 'undefined' ? document.getElementById('lvw-bub-btn') : null;
  if (btn) {
    btn.classList.toggle('on', LVW.bubOn);
    btn.setAttribute('aria-pressed', LVW.bubOn ? 'true' : 'false');
    btn.textContent = lvWorldBubLabel();
  }
  return LVW.bubOn;
}

function lvWorldToggleBubbles() {
  lvWorldSetBubbles(!LVW.bubOn);
}

function lvWorldReduced() {
  if (typeof S !== 'undefined' && S && S.set && (S.set.low || S.set.eco)) return true;
  return typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion:reduce)').matches;
}

function lvWorldHasWish(e) {
  return typeof wish !== 'undefined' && !!wish && wish.uid === e.uid && wish.rid === cur;
}

function lvWorldPickLine(e, c, p, visible) {
  const pool = [];
  const add = (arr, weight) => {
    if (!arr || !arr.length) return;
    for (let i = 0; i < weight; i++) pool.push(arr);
  };

  if (c && c.full < 45) add(LVW_LINES.hungry, 4);
  if (c && c.en < 30) add(LVW_LINES.sleepy, 4);
  if (c && c.hp >= 85) add(LVW_LINES.happy, 2);

  // phát hiện bạn mèo ở gần trong bán kính 36px
  if (p && visible && visible.length > 1) {
    const near = visible.some(o => o.e !== e && o.p && Math.hypot(o.p.x - p.x, o.p.y - p.y) <= 36);
    if (near) add(LVW_LINES.social, 3);
  }

  // phản ứng theo thời tiết hiện tại
  if (typeof wxNow === 'function') {
    try {
      const w = wxNow();
      const ty = w && w.type;
      if (ty === 'drizzle' || ty === 'storm') add(LVW_LINES.rain, 3);
      else if (ty === 'cold' || ty === 'snow' || ty === 'blizzard') add(LVW_LINES.cold, 3);
      else if (ty === 'hot' || ty === 'heatwave') add(LVW_LINES.hot, 3);
      else if (ty === 'wind' || ty === 'fog') add(LVW_LINES.wind, 2);
      else if (ty === 'ideal' || ty === 'sunny') add(LVW_LINES.ideal, 2);
    } catch (err) {}
  }

  // theo khung giờ trong ngày (giờ VN)
  const hr = lvWorldVnHour();
  if (hr >= 5 && hr <= 10) add(LVW_LINES.morning, 2);
  else if (hr >= 11 && hr <= 15) add(LVW_LINES.noon, 2);
  else if (hr >= 16 && hr <= 20) add(LVW_LINES.evening, 2);
  else add(LVW_LINES.night, 2);

  // theo tiến độ cốt truyện
  const ch = (typeof S !== 'undefined' && S && S.story && Number.isInteger(S.story.ch)) ? S.story.ch : 0;
  if (ch >= 24) add(LVW_LINES.storySky, 3);
  else if (ch >= 20) add(LVW_LINES.storyLate, 2);
  else if (ch >= 12) add(LVW_LINES.storyMid, 2);
  else add(LVW_LINES.storyEarly, 1);

  // theo tâm sự riêng & gắn kết
  const hasHeartUnread = typeof heartUnreadCount === 'function' && heartUnreadCount() > 0;
  if (hasHeartUnread) add(LVW_LINES.heart, 3);
  else if (c && c.hp >= 80) add(LVW_LINES.heart, 1);

  const bucket = pool.length ? pool[Math.floor(Math.random() * pool.length)] : LVW_LINES.happy;
  return bucket[Math.floor(Math.random() * bucket.length)];
}

function lvWorldRoundRect(g, x, y, w, h, r) {
  const rr = Math.min(r, w / 2, h / 2);
  g.beginPath();
  g.moveTo(x + rr, y);
  g.lineTo(x + w - rr, y);
  g.quadraticCurveTo(x + w, y, x + w, y + rr);
  g.lineTo(x + w, y + h - rr);
  g.quadraticCurveTo(x + w, y + h, x + w - rr, y + h);
  g.lineTo(x + rr, y + h);
  g.quadraticCurveTo(x, y + h, x, y + h - rr);
  g.lineTo(x, y + rr);
  g.quadraticCurveTo(x, y, x + rr, y);
  g.closePath();
}

function lvWorldDrawBubbles(g) {
  if (!g || !LVW.bubOn) return;
  if (typeof edit !== 'undefined' && edit) return;
  if (typeof PL !== 'undefined' && PL && PL.on) return;
  if (lvWorldReduced()) return;
  if (typeof cur === 'undefined' || typeof camX !== 'number' || typeof VW !== 'number' || !Array.isArray(ents)) return;

  const t = performance.now();
  if (LVW.lastRoom !== cur) {
    LVW.lastRoom = cur;
    LVW.active = null;
    LVW.nextAt = t + 2600 + Math.random() * 2000;
  }
  if (!LVW.nextAt) LVW.nextAt = t + 3200 + Math.random() * 2400;

  // thu thập các bé mèo hợp lệ đang hiển thị trong khung nhìn
  const vis = [];
  for (let i = 0; i < ents.length; i++) {
    const e = ents[i];
    if (!e || e.ghost || e.clone || e.dead || e.state === 'bye') continue;
    if (lvWorldHasWish(e)) continue;
    const p = e.pp || (typeof entPos === 'function' ? entPos(e) : null);
    if (!p || p.x < camX + 14 || p.x > camX + VW - 14) continue;
    const c = typeof entCat === 'function' ? entCat(e) : null;
    if (!c) continue;
    vis.push({ e, c, p });
  }

  // hủy bong bóng hết hạn hoặc không còn hợp lệ
  if (LVW.active) {
    const a = LVW.active;
    if (a.rid !== cur || t - a.born >= a.dur) {
      LVW.active = null;
    } else {
      const ok = vis.find(o => o.e.uid === a.uid);
      if (!ok) LVW.active = null;
    }
  }

  // tạo bong bóng mới sau mỗi 7.5–11 giây
  if (!LVW.active && t >= LVW.nextAt) {
    if (vis.length) {
      const cand = vis.length > 1 ? vis.filter(o => o.e.uid !== LVW.lastUid) : vis;
      const chosen = cand[Math.floor(Math.random() * cand.length)];
      const text = lvWorldPickLine(chosen.e, chosen.c, chosen.p, vis);
      LVW.active = { uid: chosen.e.uid, rid: cur, text, born: t, dur: 3800 };
      LVW.lastUid = chosen.e.uid;
      LVW.nextAt = t + 3800 + 7500 + Math.random() * 3500;
    } else {
      LVW.nextAt = t + 3000;
    }
  }

  const a = LVW.active;
  if (!a) return;
  const hit = vis.find(o => o.e.uid === a.uid);
  if (!hit) return;

  const age = t - a.born;
  const fadeIn = Math.min(1, age / 260);
  const fadeOut = Math.min(1, Math.max(0, (a.dur - age) / 680));
  const alpha = fadeIn * fadeOut;
  if (alpha <= 0.02) return;

  const ft = '600 6.5px system-ui,-apple-system,sans-serif';
  const tw = typeof txtW === 'function' ? txtW(a.text, ft) : (g.font = ft, g.measureText(a.text).width);
  const padX = 4.2;
  const w = Math.ceil(tw + padX * 2);
  const h = 11.2;
  const r = 4.6;

  // neo ngang trong camX+24 .. camX+VW-24 và làm tròn nguyên tọa độ để không phá bộ đệm TXC.m
  const anchorX = Math.max(camX + 24, Math.min(camX + VW - 24, hit.p.x));
  const bx = Math.round(Math.max(camX + 6, Math.min(camX + VW - 6 - w, anchorX - w / 2)));
  const topOff = hit.c && hit.c.star === 5 ? 55 : 46;
  const floatY = (1 - fadeIn) * 2.2;
  const minY = (typeof camY === 'number' ? camY : 0) + 6;
  const by = Math.round(Math.max(minY, hit.p.y - topOff - floatY));
  const tx = Math.round(Math.max(bx + 5, Math.min(bx + w - 5, hit.p.x)));

  const dark = typeof document !== 'undefined' && document.documentElement.getAttribute('data-theme') === 'dark';
  const fillCol = dark ? '#2d231c' : '#fffdf6';
  const strokeCol = dark ? '#c79b58' : '#8f6443';
  const textCol = dark ? '#f8eedc' : '#432917';

  g.save();
  g.globalAlpha = alpha;

  // bóng đổ nhẹ
  g.fillStyle = dark ? 'rgba(0,0,0,0.34)' : 'rgba(56,34,18,0.16)';
  lvWorldRoundRect(g, bx + 0.6, by + 0.9, w, h, r);
  g.fill();

  // thân bong bóng bo tròn
  g.fillStyle = fillCol;
  g.strokeStyle = strokeCol;
  g.lineWidth = 0.85;
  lvWorldRoundRect(g, bx, by, w, h, r);
  g.fill();
  g.stroke();

  // đuôi tam giác nhỏ chỉ về bé mèo
  g.beginPath();
  g.moveTo(tx - 2.1, by + h - 0.5);
  g.lineTo(tx, by + h + 2.7);
  g.lineTo(tx + 2.1, by + h - 0.5);
  g.closePath();
  g.fillStyle = fillCol;
  g.fill();
  g.beginPath();
  g.moveTo(tx - 2.1, by + h - 0.2);
  g.lineTo(tx, by + h + 2.7);
  g.lineTo(tx + 2.1, by + h - 0.2);
  g.strokeStyle = strokeCol;
  g.lineWidth = 0.85;
  g.stroke();

  // chữ sắc nét (dùng bộ đệm txtAt của game để tránh giật khung)
  if (typeof txtAt === 'function') {
    txtAt(g, a.text, ft, textCol, Math.round(bx + padX), Math.round(by + 2.2));
  } else {
    g.font = ft;
    g.fillStyle = textCol;
    g.textBaseline = 'top';
    g.fillText(a.text, bx + padX, by + 2.2);
  }

  g.restore();
}

// Bọc sau drawParts (DP0) để bong bóng luôn nổi trên lớp hạt phòng
{
  if (typeof drawParts === 'function') {
    const DP0 = drawParts;
    drawParts = function (g) {
      DP0.apply(this, arguments);
      lvWorldDrawBubbles(g);
    };
  }
}

/* ---------- 3. BẢN TIN CON NGÕ (openBulletin) ---------- */
const LVW_SEEN_KEY = 'meoxu_bulletin_seen_v1';
// icon pixel cho LVW_SNACKS (cùng thứ tự)
const LVW_SNACK_IC = ['fish', 'salmon', 'churu', 'leaf', 'bento', 'milk', 'shrimp', 'soup', 'cookie', 'tea'];
const LVW_WEEKDAY = ['Chủ nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'];

function lvWorldBubLabel() {
  return 'Bong bóng thoại: ' + (LVW.bubOn ? 'Bật' : 'Tắt');
}

function lvWorldXoaiTip(wxObj) {
  const ty = wxObj && wxObj.type;
  if (ty === 'storm') return 'Ngoài trời đang mưa giông sấm sét đó chủ nhà! Tớ dặn rồi nhé: nhớ kiểm tra cửa nẻo, giữ ấm cho mấy bé nhỏ và tạm hoãn viễn chinh xa kẻo ướt lông!';
  if (ty === 'drizzle') return 'Mưa lất phất mát trời nhưng phòng ngoài hiên dễ bị tạt nước lắm. Tớ vừa kiểm tra tấm chăn vá rồi, chủ nhà nhớ để ý độ khô ráo cho các bé nhé!';
  if (ty === 'blizzard' || ty === 'snow') return 'Lạnh cắt da luôn ấy chủ nhà ơi! Tớ cuộn tròn sát bếp sưởi nãy giờ rồi, nhớ bật máy sưởi đủ phòng và trữ thêm chút thuốc phòng cảm nhé!';
  if (ty === 'cold') return 'Gió lạnh tràn về đầu ngõ rồi. Tớ khuyên chủ nhà đặt thêm đệm ấm hoặc máy sưởi để tụi nhỏ ngủ ngon không bị rét râu!';
  if (ty === 'heatwave' || ty === 'hot') return 'Nắng gắt quá làm tớ phải nằm bẹp xuống sàn gạch mát luôn nè! Chủ nhà nhớ châm đầy bát nước và bật máy làm mát cho cả nhà giải nhiệt nhé!';
  if (ty === 'wind' || ty === 'fog') return 'Gió lớn kèm sương mù dễ làm lệch hướng khi đi xa. Tớ dặn mấy bé mang đủ đồ sinh tồn trước khi ra khỏi cổng rồi đấy!';
  if (ty === 'ideal') return 'Hôm nay thời tiết lý tưởng số một luôn! Tớ chấm ngay đây là ngày vàng để đi viễn chinh kiếm xu và chụp vài tấm ảnh kỷ niệm ngoài sân!';
  return 'Trời đẹp êm dịu quá chủ nhà ơi! Tớ trực gác thảm chùi chân từ sáng rồi, nhớ vuốt ve các bé, tưới vườn cỏ mèo và xem ước muốn của các bé hôm nay nhé!';
}

// việc ngắn rút từ lời dặn của Xoài ở trên (cùng nhánh thời tiết)
function lvWorldWxTodo(wxObj) {
  const ty = wxObj && wxObj.type;
  if (ty === 'storm') return 'Tạm hoãn viễn chinh xa';
  if (ty === 'drizzle') return 'Giữ khô ráo phòng ngoài hiên';
  if (ty === 'blizzard' || ty === 'snow' || ty === 'cold') return 'Bật máy sưởi cho các phòng';
  if (ty === 'heatwave' || ty === 'hot') return 'Châm đầy bát nước';
  if (ty === 'wind' || ty === 'fog') return 'Mang đồ sinh tồn khi đi xa';
  if (ty === 'ideal') return 'Đi viễn chinh kiếm xu';
  return 'Vuốt ve các bé';
}

function lvWorldEsc(s) {
  if (typeof esc === 'function') return esc(s);
  return String(s == null ? '' : s).replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
}

// tối đa 3 việc: chương truyện đang chờ, tâm sự mới, việc theo thời tiết; thiếu thì lấy việc chăm sóc thường ngày
function lvWorldTodos(wxObj) {
  const L = [];
  try {
    if (typeof STORY !== 'undefined' && typeof storyS === 'function' && typeof storyOn === 'function' && storyOn()) {
      const s = storyS(), tot = STORY.length;
      if (s.ch >= tot) L.push('Đọc trang Nhật ký mới');
      else {
        const n = s.ch + 1, ph = typeof storyPhase === 'function' ? storyPhase() : s.st;
        L.push(ph === 'lock' ? 'Lên cấp ' + STORY[s.ch].lv + ' để mở chương ' + n
          : ph === 'intro' ? 'Đọc cảnh mở đầu chương ' + n
          : ph === 'end' ? 'Xem cảnh kết chương ' + n
          : 'Làm mục tiêu chương ' + n);
      }
    }
  } catch (e) {}
  const unread = typeof heartUnreadCount === 'function' ? heartUnreadCount() : 0;
  if (unread > 0) L.push('Nghe ' + unread + ' tập tâm sự mới');
  for (const t of [lvWorldWxTodo(wxObj), 'Vuốt ve các bé', 'Xem ước muốn của các bé']) {
    if (L.length < 3 && !L.includes(t)) L.push(t);
  }
  return L.slice(0, 3);
}

function lvWorldToday() {
  return typeof vnDayN === 'function' ? vnDayN(lvWorldClock()) : lvWorldDayNum();
}

function lvWorldMarkSeen() {
  try { localStorage.setItem(LVW_SEEN_KEY, String(lvWorldToday())); } catch (e) {}
}

function lvWorldBulletinDone() {
  lvWorldMarkSeen();
  if (typeof closeModal === 'function') closeModal();
}

function lvWorldBulletinBody() {
  const t = lvWorldClock();
  const dayNum = lvWorldDayNum(t);
  const d = new Date(t + 7 * 3600000);
  const hr = d.getUTCHours();
  const greet = hr < 11 ? 'Chào buổi sáng!' : hr < 14 ? 'Chào buổi trưa!' : hr < 18 ? 'Chào buổi chiều!' : 'Chào buổi tối!';
  const hl = lvWorldHeadline(t);
  const si = lvWorldHash(dayNum, 29) % LVW_SNACKS.length;
  const snack = LVW_SNACKS[si];
  const g1 = lvWorldHash(dayNum, 53) % LVW_GOSSIP.length;
  let g2 = lvWorldHash(dayNum, 97) % LVW_GOSSIP.length;
  if (g2 === g1) g2 = (g1 + 1) % LVW_GOSSIP.length;
  let wxObj = null;
  try { if (typeof wxNow === 'function') wxObj = wxNow(); } catch (e) {}
  const tip = lvWorldXoaiTip(wxObj);
  const on = typeof storyOn !== 'function' || storyOn();
  const lockTx = on ? null : 'Xong hướng dẫn tân thủ';
  const unread = typeof heartUnreadCount === 'function' ? heartUnreadCount() : 0;
  const E = lvWorldEsc;

  const card = (ic, h, inner) => '<section class="ucard lvw-card"><h4>' + uIc(ic, 32) + ' ' + h + '</h4>' + inner + '</section>';
  return '<div class="lvw-hd">' +
      '<h4 class="u-h2">' + LVW_WEEKDAY[d.getUTCDay()] + ', ' + E(lvWorldVnDate(t)) + ' · ' + greet + '</h4>' +
      '<p class="u-sub u-2l" tabindex="0" data-tip="' + E(hl.tag + ': ' + hl.text) + '">' + E(hl.text) + '</p>' +
      '<div class="urow">' +
        uChip('Tâm trạng ngõ: ' + E(hl.mood), 'acc') +
        uChip(uIc('scroll', 16) + 'Tin hành lang', '', 'Cô Ba Tam Thể kể: ' + LVW_GOSSIP[g1] + ' ' + LVW_GOSSIP[g2]) +
      '</div>' +
    '</div>' +
    '<div class="ugrid lvw-cards">' +
      card('cat', 'Lời dặn của Xoài', '<p class="u-2l" tabindex="0" data-tip="' + E(tip) + '">' + E(tip) + '</p>') +
      card(LVW_SNACK_IC[si] || 'bowl', 'Món may mắn',
        '<p><b>' + E(snack.n) + '</b></p><p class="u-sub u-2l">' + E(snack.note) + '</p><p class="u-cap">Cho vui thôi, không cộng chỉ số.</p>') +
      card('check', 'Việc nên làm hôm nay',
        '<ul class="lvw-todo">' + lvWorldTodos(wxObj).map(x => '<li>' + E(x) + '</li>').join('') + '</ul>') +
    '</div>' +
    '<div class="urow lvw-acts">' +
      uBtn(uIc('book', 16) + 'Mở Sổ truyện', "closeModal();openStory('story')", 's', { lock: lockTx }) +
      uBtn(uIc('sword', 16) + 'Vào Trận chiến', "closeModal();openStory('boss')", 's', { lock: lockTx }) +
      (typeof openHeartEvents === 'function'
        ? uBtn(uIc('heart', 16) + 'Nghe Tâm sự' + (unread ? ' (' + unread + ')' : ''), 'closeModal();openHeartEvents()', 's', { lock: lockTx })
        : '') +
      uBtn(lvWorldBubLabel(), 'lvWorldToggleBubbles()', 't',
        { attr: 'id="lvw-bub-btn" aria-pressed="' + LVW.bubOn + '" data-tip="Các bé thỉnh thoảng nói vài câu ngắn trong phòng"' }) +
      '<span class="lvw-sp"></span>' +
      uBtn('Đã xem', 'lvWorldBulletinDone()', 'p') +
    '</div>';
}

function openBulletin() {
  if (typeof uwOpen !== 'function') return;
  // mở (tay hay tự động) đều tính là đã xem hôm nay, để đóng bằng Esc không bị tự mở lại
  lvWorldMarkSeen();
  uwOpen({ id: 'bulletin', ic: 'scroll', title: 'Bản tin con ngõ', body: lvWorldBulletinBody, cls: 'lvw-w' });
}

// tự hiện một lần khi sang ngày mới (giờ Việt Nam), chỉ khi game đang rảnh
function lvWorldAutoBulletin() {
  if (typeof S === 'undefined' || !S || !S.tut || !S.tut.done || document.hidden) return;
  let seen = NaN;
  try { seen = +localStorage.getItem(LVW_SEEN_KEY); } catch (e) { return; }
  if (seen === lvWorldToday()) return;
  const m = document.getElementById('modal'), gz = document.getElementById('gz');
  if ((m && m.style.display === 'flex') || (gz && gz.className)) return;
  if (document.querySelector('#stsc,#stcontra.on,#fest-ov,#mxtitle')) return;
  if (typeof needLandscape === 'function' && needLandscape()) return;
  if (typeof stQuiet === 'function' && !stQuiet()) return;
  openBulletin();
}
if (typeof document !== 'undefined') setInterval(() => { try { lvWorldAutoBulletin(); } catch (e) {} }, 5000);
