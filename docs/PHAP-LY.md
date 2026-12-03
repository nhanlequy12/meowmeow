# Rà soát bản quyền và pháp lý (2026-12-03)

Đây là bản rà soát kỹ thuật do Claude làm, không phải tư vấn pháp lý. Chỗ nào ghi "chưa chắc" thì cần luật sư xem.

## 1. Tài nguyên trong game và app

| Tài nguyên | Nguồn | Giấy phép | Dùng thương mại | Ghi công | Rủi ro |
|---|---|---|---|---|---|
| Mã game (`js/`, `css/`, `index.html`, `server.py`) | Viết riêng cho dự án (chủ dự án cùng Claude, Codex) | Của chủ dự án | Được | Không cần | Thấp |
| Hình mèo, nội thất, biểu tượng (`art.js`, `catkit.js`, `js/cats/`, `js/furn/`, `icons/`) | Vẽ bằng mã, không lấy ảnh ở đâu | Của chủ dự án | Được, trừ phần nhận diện nhân vật (mục 2) | Không cần | Cao với mèo hóa trang nhân vật |
| Nhạc chiptune, giọng meo, âm bấm | Tổng hợp bằng Web Audio trong mã | Của chủ dự án | Được | Không cần | Thấp |
| Bài hát «Nắng trên đệm mèo» (`audio/nang-tren-dem-meo.mp3`) | File WAV do chủ dự án đưa | **Chưa rõ** | **Chưa rõ** | **Chưa rõ** | **Chưa rõ: cần chủ dự án cho biết ai sáng tác, có tạo bằng AI không, điều khoản của công cụ tạo nhạc** |
| Phông MeoXu Pixel | Galmuri11 v2.40.4, © Lee Minseo | SIL OFL 1.1 | Được (không bán riêng font) | Kèm giấy phép, đã có `css/fonts/OFL-Galmuri.txt` | Thấp: đã đổi tên đúng điều khoản Reserved Font Name |
| Phông Nunito | © The Nunito Project Authors | SIL OFL 1.1 | Được | Kèm giấy phép, đã có `css/fonts/OFL-Nunito.txt` | Thấp |
| Tauri 2 và 233 crate Rust trong `MeoXu.exe` | crates.io | MIT, Apache-2.0, BSD, ISC, Zlib, Unicode-3.0, CDLA-Permissive-2.0, MPL-2.0 (4 crate: cssparser, selectors, dtoa-short, option-ext) | Được | Có: kèm văn bản giấy phép. Đã làm `legal/third-party-rust.txt` (sinh bằng `node tools/mknotices.js`), có trong app | Thấp. **Không có GPL, AGPL.** MPL-2.0 chỉ buộc công khai mã của chính file MPL nếu sửa; không sửa nên chỉ cần ghi nguồn |
| `@tauri-apps/cli` (npm) | npm | MIT hoặc Apache-2.0 | Được | Không cần (chỉ dùng lúc build, không đóng vào app) | Không |
| Microsoft Edge WebView2 Runtime và trình cài | Microsoft | Điều khoản phần mềm Microsoft; trình cài được phép phân phối lại kèm app | Được | Nên ghi tên | Thấp |
| NSIS (bộ cài) | nsis.sourceforge.io | zlib/libpng | Được | Không bắt buộc | Không |
| Python (cho người host chạy `server.py`) | python.org | PSF | Được | Không cần (không phân phối kèm) | Không |

Trang "📜 Giấy phép & Ghi công" trong Cài đặt (`js/credits.js`) liệt kê tất cả các dòng trên, có nút xem toàn văn giấy phép font và thư viện Rust.

## 2. Rủi ro lớn nhất: nhân vật có bản quyền và người thật

- Game có 64 mèo trang phục, phần lớn theo nhân vật có bản quyền (Naruto, Goku, Gojo, Harry Potter, Darth Vader, Hello Kitty, Kuromi, Pusheen, Doraemon…) và 4 người thật (Faker, Oner, Keria, Hackclaw: tên, hình tượng, danh hiệu).
- Từ commit `e98a0e0` gacha chỉ ra giống thật, mèo nhân vật bị khóa trong Sưu tập. Nhưng mã, hình, intro, câu thoại của các bé vẫn nằm trong repo công khai và trong file .exe trên GitHub Releases, nên vẫn là "phân phối".
- Nhãn "fan-made, phi thương mại, không liên kết" giảm hiểu lầm nhưng **không** miễn trách nhiệm xâm phạm quyền tác giả, nhãn hiệu (Hello Kitty, Star Wars, Harry Potter đều là nhãn hiệu đăng ký) hay quyền đối với hình ảnh và tên của người thật.
- Chưa sửa gì trong phần này vì phải chủ dự án quyết. Các hướng:
  1. Giữ như hiện tại (chơi riêng với bạn bè): chuyển repo sang riêng tư hoặc gỡ các bản Pre-release công khai.
  2. Làm bản công khai không có mèo nhân vật: bỏ hẳn dữ liệu, hình và intro của các bé này khỏi bản build công khai (có thể bằng cờ build), bé đã có trong bản lưu đổi thành trang phục tự sáng tác.
  3. Thay bằng trang phục tự sáng tác giữ cơ chế (5★, trang phục hiếm, intro), đổi tên và hình đủ xa nhân vật gốc.

## 3. Tên "Mèo Xu"

- Không thấy game hay app nào tên "Mèo Xu", "Meo Xu", "MeoXu" trên Google Play, App Store, Steam, itch.io (tra ngày 2026-12-03).
- **Chưa tra được** cơ sở dữ liệu nhãn hiệu (WIPO đòi captcha, IP Việt Nam cần JavaScript). Chủ dự án tự tra:
  1. [branddb.wipo.int](https://branddb.wipo.int): gõ `MEOXU`, `MEO XU`, `MÈO XU`, chế độ fuzzy, lọc nước VN, nhóm Nice 9 và 41.
  2. [iplib.ipvietnam.gov.vn](http://iplib.ipvietnam.gov.vn) › Nhãn hiệu: tìm có dấu và không dấu, nhóm 09 và 41, xem cả đơn đang thẩm định.
- Logo hiện là con mèo vẽ bằng mã (`icons/`), không giống logo nào đã biết.

## 4. Dữ liệu cá nhân (Luật 91/2025/QH15, Nghị định 356/2025/NĐ-CP, hiệu lực 01/01/2026)

Nghị định 356 thay Nghị định 13/2023. Mức phạt ở Nghị định 330 (chưa đọc).

- Chế độ một mình: không xử lý dữ liệu của ai ngoài chính người chơi, trên máy họ.
- Chế độ bạn bè: tên, bản lưu, IP, nhật ký là dữ liệu cá nhân. Người host nhiều khả năng là bên kiểm soát và xử lý dữ liệu; luật không có miễn trừ cho mục đích cá nhân, gia đình.
- Đã làm:
  - Chính sách quyền riêng tư bản 2 (`desktop/legal/privacy_vi.txt`): ai giữ dữ liệu, mục đích từng loại, thời hạn lưu, quyền của người chơi và thời hạn đáp ứng, rút đồng ý, trẻ em theo mốc 7 và 16 tuổi (bản cũ ghi 13), đường hầm có thể đi qua máy chủ nước ngoài, sự cố.
  - App tăng `TERMS_VER` lên 2 nên hỏi đồng ý lại khi cập nhật.
  - Hộp vào máy chủ có ô đồng ý không đánh sẵn; máy chủ từ chối hồ sơ mới khi chưa đồng ý và lưu `consent: {v, t}` làm bằng chứng (Nghị định 356 Điều 6).
- Chưa làm, cần quyết:
  - Xóa hồ sơ tự động sau một thời gian không chơi (làm mất dữ liệu người chơi nên cần chủ dự án đồng ý mốc).
  - Không cho người host xem IP đầy đủ (băm hoặc cắt bớt), để bớt rủi ro nhật ký kèm IP bị coi là "dữ liệu theo dõi hành vi" (dữ liệu nhạy cảm, Điều 4.1(l) Nghị định 356).
  - Hồ sơ đánh giá tác động và hồ sơ chuyển dữ liệu ra nước ngoài (nếu dùng cloudflared): chưa rõ cá nhân chơi cho vui có phải nộp không.

## 5. Nền tảng phát hành

- GitHub Releases: chính sách của GitHub cấm nội dung xâm phạm quyền sở hữu trí tuệ; chủ quyền có thể gửi yêu cầu gỡ (DMCA) và repo bị khóa.
- Microsoft Store, Steam: đều yêu cầu nhà phát hành có quyền với mọi tài nguyên; bản có mèo nhân vật sẽ không qua kiểm duyệt. Store còn cần chính sách quyền riêng tư có đường dẫn công khai (đã có) và chữ ký số.

## 6. Câu hỏi cho luật sư

1. Phát hành miễn phí, phi thương mại một game có mèo hóa trang theo nhân vật anime, phim, game có bản quyền và theo tuyển thủ esports có thật (tên, biệt danh, danh hiệu): rủi ro tại Việt Nam và quốc tế? Ghi chú "fan-made" có tác dụng gì?
2. Bài hát «Nắng trên đệm mèo» (khi biết nguồn): có được phân phối kèm game không, cần ghi công thế nào?
3. Cá nhân host máy chủ cho bạn bè, không thu tiền, có thuộc phạm vi Luật 91/2025 không? Tác giả phần mềm mã nguồn mở có là bên kiểm soát dữ liệu không?
4. Nhật ký sự kiện trong game kèm IP có bị coi là dữ liệu nhạy cảm theo Điều 4.1(l) Nghị định 356 không? Giữ IP bao lâu là hợp lý?
5. Người host có phải nộp hồ sơ đánh giá tác động xử lý dữ liệu không? Dùng đường hầm Cloudflare có bị tính là chuyển dữ liệu ra nước ngoài không?
6. Nghị định 330 đòi xác minh tuổi ở mức nào cho game miễn phí?
7. Có nên đăng ký nhãn hiệu "Mèo Xu" (nhóm 9, 41) trước khi phát hành rộng không?
8. Điều khoản sử dụng (`desktop/legal/eula_vi.txt`) đã đủ để giới hạn trách nhiệm của tác giả chưa?

Nguồn chính: [Luật 91/2025](https://english.luatvietnam.vn/dan-su/law-on-personal-data-protection-law-no-91-2025-qh15-405135-d1.html), [Nghị định 356/2025](https://luatvietnam.vn/dan-su/nghi-dinh-356-2025-nd-cp-quy-dinh-chi-tiet-luat-bao-ve-du-lieu-ca-nhan-422896-d1.html), [EY về Nghị định 330](https://www.ey.com/content/dam/ey-unified-site/ey-com/vi-vn/technical/tax/documents/ey-vn-decree-330-providing-sanctions-for-personal-data-protection.pdf). Số điều lấy từ bản dịch của LuatVietnam; chưa đối chiếu nguyên văn tiếng Việt.
