# ⚔️ LIMBUS TACTICS — Đấu Trường Sinh Tồn

Game auto-battler kết hợp **lối chơi TFT (Đấu Trường Chân Lý)** với **nhân vật & kỹ năng Limbus Company**, chạy 100% trong trình duyệt, không cần cài đặt gì.

## 🎮 Cách chơi

1. Mở file `index.html` bằng trình duyệt (double-click), hoặc chạy server local:
   ```
   cd limbus-tactics && npx serve .
   ```
2. **Giai đoạn Chuẩn Bị**: mua quân ở cửa hàng (20 Sinners & nhân vật Limbus), đặt lên **sân hex 4 hàng × 7 ô (28 ô) như TFT** (số quân tối đa = cấp độ). Phím tắt như TFT: **D** Roll · **F** Mua XP · **W** Đặt quân chọn lên sân · **E** Bán quân · **Esc** Bỏ chọn.
3. Mua **3 bản sao cùng quân → tự ghép 2★**, đủ 9 bản → 3★.
4. **Trang bị**: mở 🎁 Hòm Quà để nhận mảnh. Bật "Chế độ ghép" rồi chọn 2 mảnh → ghép thành trang bị hoàn thiện (21 công thức). Bấm mảnh → bấm quân để gắn (tối đa 3/quân).
5. **Lõi EGO**: ở vòng 1-4, 3-1, 5-1 chọn 1 trong 3 Lõi nâng cấp cho cả trận (10 loại).
6. **Combat**: tự động. Có cơ chế **CLASH** của Limbus — 2 quân chạm trán nhau sẽ "so tài", bên mạnh hơn (cộng khắc chế 7 Tội: Thịnh Nộ → Dục Vọng → Lười Biếng → Tham Ăn → U Sầu → Kiêu Ngạo → Đố Kỵ → Thịnh Nộ) giành ưu thế.
7. **Nguồn gốc & Lớp**: LCB, K Corp, W Corp, Dieci, Blade Lineage, Shi Hiệp Hội + Đấu Sĩ/Xạ Thủ/Hỗ Trợ — đủ số lượng kích hoạt bậc hiệu ứng.
8. Sống sót qua hết vòng 6-6 để CHIẾN THẮNG.

## 🧪 Kiểm thử lỗi (`node tests/run_tests.js` → 68/68 PASS)

**Ghép trang bị**: ghép 2 mảnh trong kho / trên thân quân ✓ · chặn ghép trang bị đã hoàn thiện ✓ · chặn gắn mảnh thứ 4 ✓ · chặn ghép khi đang combat ✓ · chỉ số cộng đúng ✓

**Mở hòm**: chặn mở khi không có hòm ✓ · chặn double-click ăn đôi thưởng ✓ · chặn mở khi đang combat ✓ · 200 lần mở liên tục không lỗi ✓

**Lõi EGO**: chọn 1/3 ✓ · chặn chọn lần 2 ✓ · chặn chọn ngoài danh sách ✓ · bỏ qua được ✓

**Lỗi kinh điển TFT**: chặn mua thiếu vàng / băng ghế đầy (không mất vàng) ✓ · băng ghế đầy nhưng ghép được 2★ thì vẫn mua được ✓ · ghép 2★/3★ tự động đúng ✓ · pool trừ/trả đúng ✓ · bán quân hoàn vàng + trang bị rớt lại ✓ · giới hạn quân theo cấp độ ✓ · lãi tối đa +5 ✓ · thưởng chuỗi ✓ · HP không âm ✓

**Lỗi kinh điển Limbus**: Clash + khắc chế Tội ✓ · đủ mana cast & reset ✓ · creep không cast ✓ · combat luôn kết thúc (thắng/thua/hòa 45s) ✓ · quân chết không xử lý 2 lần ✓

**Mô phỏng trọn ván** 3 seed với hành vi ngẫu nhiên: không crash, vàng không âm, băng ghế ≤ 9, quân ≤ 3 trang bị.

## 🗂 Cấu trúc

```
limbus-tactics/
├── index.html          # Trang chơi
├── css/style.css       # Giao diện
├── js/game.js          # Logic game thuần (chạy cả trong Node để test)
├── js/ui.js            # Tương tác & vẽ màn hình
└── tests/run_tests.js  # Bộ test tự động
```
