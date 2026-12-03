# Nhiệm vụ acc3-hat: 14 món ô ĐẦU (`ACCART.HEAD`), file `js/acc/art3-hat.js`
Đọc `docs/tasks/acc-common.md` trước. Đợt 4. Mẫu: đọc 1-2 hàm trong `js/acc/art-hat.js` và `js/acc/art2-hat.js` (cách đặt bằng `headBox(F)`); KHÔNG sửa các file đó. Chú ý đừng để vật cao (sừng, chong chóng, cuống) bị cắt khỏi mép trên khung (trên đầu có khoảng 12 hàng trống). Mũ phải ôm đúng đầu cả 5 giống mẫu và đi theo ở dáng liếm lông, nhảy. Kính: đặt theo mỏ neo mắt, không che mắt thật.
Các id (mô tả đầy đủ ở `js/acc-data.js`, `rg -n "id:'<id>'" js/acc-data.js`):
- `tophat` (Mũ chóp cao): Mũ chóp cao đen dải lụa đỏ, kiểu ảo thuật gia.
- `fez` (Mũ fez): Mũ fez đỏ hình trụ cụt, tua đen buông bên.
- `viking` (Mũ Viking): Mũ sắt Viking có hai chiếc sừng trắng cong.
- `knight` (Mũ giáp hiệp sĩ): Mũ giáp bạc có tấm che mặt nhấc lên và chùm lông đỏ.
- `wizard` (Mũ pháp sư): Mũ nhọn xanh đêm điểm sao và trăng vàng.
- `propeller` (Mũ chong chóng): Mũ lưỡi trai nhiều màu có chong chóng nhỏ trên đỉnh.
- `headband` (Băng đô thể thao): Băng đô đỏ thấm mồ hôi quấn quanh trán.
- `bucket` (Mũ tai bèo): Mũ tai bèo be viền khâu, rộng vành mềm.
- `goggles` (Kính phi công): Kính bảo hộ phi công tròn gọng nâu, tròng xanh.
- `heartglasses` (Kính trái tim): Kính gọng hồng hình hai trái tim.
- `princess` (Vương miện công chúa): Vương miện hồng ngọc nhỏ xinh đính đá lấp lánh.
- `mushroom` (Mũ nấm): Mũ hình nấm đỏ chấm trắng.
- `pumpkin` (Mũ bí ngô): Mũ bí ngô cam có cuống xanh và nụ cười nhỏ.
- `bear` (Mũ gấu): Mũ len nâu có hai tai gấu tròn.

Mỗi món phải khác hẳn nhau về hình khối và màu (đừng làm các món na ná), dễ phân biệt ở cỡ nhỏ. Soát mỗi món bằng `K=3 node tools/accprev.js <id> ...` ở cả 5 giống mẫu và đủ các dáng; sửa tới khi ổn. Đăng ký hàm vẽ đúng tên id vào `ACCART.HEAD.<id>`.
