# ic-ev: vẽ 3 icon cho sự kiện mùa xuân và hè, file `js/icons/ic-ev.js` (file mới)

Chỉ ghi đúng một file. Không sửa file nào khác.

Đọc `docs/tasks/ic-04.md` mục "Cách viết" và "Kiểm tra" (thay `ic-04` bằng `ic-ev`): lưới 12 × 12, cùng kiểu với icon có sẵn trong `js/art.js`, đăng ký bằng `Art.addIcon({...})`. Tên mới không trùng tên có sẵn (xem `node -e` in `Art.icons` hoặc danh sách trong ic-04.md cộng các icon của `js/icons/*.js`).
- `balloon`: Bóng bay: một quả bóng bay đỏ hồng to hình giọt ngược, điểm sáng trắng, nút thắt nhỏ và sợi dây cong xuống dưới. Dùng làm tiền "Bóng bay" của sự kiện Thiếu nhi.
- `shell`: Vỏ ốc: vỏ sò quạt màu hồng kem có các gân tỏa từ đáy, mép lượn sóng. Dùng làm tiền "Vỏ ốc" của Mùa hè biển.
- `dragonboat`: Thuyền rồng: thuyền dài nhìn ngang, đầu rồng xanh lá ngẩng cao bên trái, thân đỏ có sọc vàng. Dùng làm biểu tượng sự kiện Đoan Ngọ.
Soát bằng `node tools/icprev.js js/icons/ic-ev.js`.

## Sau khi xong (người chạy làm, không phải Codex)
Thêm `<script src="js/icons/ic-ev.js"></script>` vào `index.html` ngay sau thẻ của `js/icons/ic-04.js` (hoặc file icon cuối cùng). `js/event-ui.js` tự dùng ba icon này khi có (`evIco`), chưa có thì dùng icon thay thế.
Chạy: `tools/run_codex_ic.sh ev` (chép về `js/icons/ic-ev.js`).
