# ⚔️ LIMBUS TACTICS — Đấu Trường Sinh Tồn

Game auto-battler kết hợp **lối chơi TFT (Đấu Trường Chân Lý)** với **nhân vật & kỹ năng Limbus Company**, chạy 100% trong trình duyệt, không cần cài đặt gì.

## 🎮 Cách chơi

1. Mở file `index.html` bằng trình duyệt (double-click), hoặc chạy server local:
   ```
   cd limbus-tactics && npx serve .
   ```
2. **Giai đoạn Chuẩn Bị**: mua quân ở cửa hàng (20 Sinners & nhân vật Limbus), đặt lên **sân hex 4 hàng × 7 ô (28 ô) như TFT** (số quân tối đa = cấp độ). Phím tắt như TFT: **D** Roll · **F** Mua XP · **W** Đặt quân chọn lên sân · **E** Bán quân · **Esc** Bỏ chọn.
3. Mua **3 bản sao cùng quân → tự ghép 2★**, đủ 9 bản → 3★.
4. **Trang bị**: mở 🎁 Hòm Quà để nhận mảnh. Bật "Chế độ ghép" rồi chọn 2 mảnh → ghép thành trang bị hoàn thiện (45 công thức TFT: Vô Cực Kiếm, Huyết Kiếm, Nỏ Guinsoo, Blue Buff, Morellonomicon, Vuốt Rồng…). Bấm mảnh → bấm quân để gắn (tối đa 3/quân).
5. **Lõi EGO**: ở vòng 1-4, 3-1, 5-1 chọn 1 trong 3 Lõi nâng cấp cho cả trận (10 loại).
6. **Combat**: tự động. Có cơ chế **CLASH** của Limbus — 2 quân chạm trán nhau sẽ "so tài", bên mạnh hơn (cộng khắc chế 7 Tội: Thịnh Nộ → Dục Vọng → Lười Biếng → Tham Ăn → U Sầu → Kiêu Ngạo → Đố Kỵ → Thịnh Nộ) giành ưu thế.
7. **Nguồn gốc & Vai trò**: 11 tộc hệ + 5 vai trò class (Thuật Sư · Xạ Thủ · Đấu Sĩ · Đỡ Đòn Phép · Đỡ Đòn Vật Lý) — đủ số lượng kích hoạt bậc hiệu ứng, bậc 4 có hiệu ứng đặc biệt (Song Triệu / Đa xạ / Cộng dồn Tốc Đánh).
8. **Kỳ ngộ**: trước vòng 2-2, 3-3, 4-2, 5-3 xuất hiện Kỳ Ngộ ngẫu nhiên (6 loại: kho báu, giấc mơ XP, sương mù, quái điên loạn, kẻ lang thang, phúc lành Roll miễn phí).
9. **Quả cầu quà**: thắng PvE/PvP có thể rơi quả cầu (🔵 Xanh / 🟡 Vàng / 🌈 Cầu Vồng) — mở ra vàng, mảnh trang bị, trang bị hoàn thiện, quân, Xẻng Vàng, Chảo Sắt.
10. **Sảnh + Chảo**: thêm 15 công thức mới (Xẻng Vàng + Chảo Sắt → **Xẻng Chảo Vàng** huyền thoại) — đủ 36/36 công thức ghép, không thể bị lỗi ghép thất bại.
11. **Nhập vòng**: nhận 1 quân 1₫ random miễn phí trước vòng 1-1; vòng 1-1 (đánh quái) không cho mua quân.
12. **Sống sót qua hết vòng 6-6 để CHIẾN THẮNG.**

## 🎮 Tính năng giao diện giống TFT

- **Sân đấu 3D** (hex 7×8, nghiêng perspective như TFT) · **Kéo thả quân** (kéo lên sân, đổi chỗ, kéo vào vùng 💰 Để bán)
- **Hiệu ứng chiến đấu**: số dame bay từ ô quân (dame đỏ/thường, chí mạng vàng to, hồi xanh lá, khiên xanh da trờ), quân vung đấn khi attack, chạm trúng lóe sáng, gục ngã xoay + mờ dần
- **🌊 Vòng Carousel** ở x-4 của mỗi stage: chọn 1 trong 6 quân đứng trên vòng trận, một số có kèm mảnh trang bị — giống TFT
- **Nhịp vòng đúng TFT**: stage 1 gồm 4 vòng; từ stage 2 mỗi stage 7 vòng (x-1→x-3 PvP · x-4 Carousel · x-5/x-6 PvP · x-7 Đánh quái nhả loot) · Lõi EGO (augment) ở 2-1, 3-2, 4-2 · kết thúc ở 6-7
- **Màn hình kết quả sau mỗi trận** (thắng/thua/hòa + thu nhập) hiển thị trước, rồi mới đến Lõi/Kỳ ngộ/Carousel — đúng chuỗi TFT · băng đếm ngược tự reset sau mỗi vòng
- **⏱ Đếm ngược 30s** trên thanh đỉnh + hiển thị vòng đấu; hết giờ tự động giao đấu
- **Thu nhập TFT**: +5 cơ bản, lãi tối đa +5, thưởng chuỗi, thưởng quái — xem trước ở ô vàng
- **Thống kê trận** (bấm **Tab**): dame gây ra/nhận, máu hồi, giáp/khiên đã buff của cả 2 đội
- **Chọn Lõi EGO kiểu Augment**: 3 lõi random với độ hiếm Bạc/Vàng/Cầu Vồng
- **11 tộc hệ**: LCB, K Corp, W Corp, Dieci, Blade Lineage, Shi Hiệp Hội + Zwei Hiệp Hội, Cinq Hiệp Hội, Oufi Hiệp Hội, The Ring, Wuthering Heights
- **🔒 Khóa cửa hàng**: bấm nút 🔒/🔓 để giữ shop qua vòng (giống TFT) — không khóa thì tự động roll shop mỗi vòng
- **⏱ Hiệp phụ kiểu URF**: giao tranh kéo quá 30s thì vào hiệp phụ — quân đánh nhanh hơn (AS +10%/s) và sát thương tăng dần (+12%/s), hết 45s không ai chết thì hòa
- **🏆 Lobby 8 người**: danh sách HP góc phải (BẠN + 7 bot), bot dần dần bị loại theo từng vòng, hiển thị hạng đạt được khi thua (#2→#8), sống sót cuối = Vô địch #1
- **🏹 Kéo trang bị**: kéo mảnh trang bị từ khay dưới lên thả trực tiếp vào quân để gắn (giống TFT)
- **📣 Banner kết quả kiểu TFT**: hết trận hiện banner THẮNG/THẤT BẠI tự tắt sau ~2.6s, quay lại chuẩn bị ngay — không còn modal chặn phải bấm Tiếp Tục
- **🤖 Địch PvP = board của bot trong lobby**: mỗi bot có board riêng, mua quân & ghép sao theo stage; mỗi vòng PvP đấu với board của 1 bot còn sống (giống đấu với người thật)
- **Sát thương người chơi kiểu TFT**: base theo stage (2→15) + 1/2/3 damage theo sao mỗi quân địch còn sống
- **👑 Hiệu ứng 3★ 5-cost**: quân 5 vàng lên 3 sao có vương miện 👑, aura vàng phát sáng, cast kèm chữ ✨ TUYỆT CHIÊU ✨ + rung sân đấu + buff mạnh (+35% sức kỹ năng, +15% chỉ số)
- **🌐 Multiplayer thật**: server Node thuần không dependency (`node server/server.js`) — tạo phòng mã 4 ký tự, cả phòng chơi cùng seed, HP + board thật của bạn bè đòng bộ vào lobby và các vòng PvP (xem `server/README.md`)

## 🧪 Kiểm thử lỗi (`node tests/run_tests.js` → 94/94 PASS)

**Ghép trang bị**: ghép 2 mảnh trong kho / trên thân quân ✓ · chặn ghép trang bị đã hoàn thiện ✓ · chặn gắn mảnh thứ 4 ✓ · chặn ghép khi đang combat ✓ · chỉ số cộng đúng ✓

**Mở hòm**: chặn mở khi không có hòm ✓ · chặn double-click ăn đôi thưởng ✓ · chặn mở khi đang combat ✓ · 200 lần mở liên tục không lỗi ✓

**Lõi EGO**: chọn 1/3 ✓ · chặn chọn lần 2 ✓ · chặn chọn ngoài danh sách ✓ · bỏ qua được ✓

**Lỗi kinh điển TFT**: chặn mua thiếu vàng / băng ghế đầy (không mất vàng) ✓ · băng ghế đầy nhưng ghép được 2★ thì vẫn mua được ✓ · ghép 2★/3★ tự động đúng ✓ · pool trừ/trả đúng ✓ · bán quân hoàn vàng + trang bị rớt lại ✓ · giới hạn quân theo cấp độ ✓ · lãi tối đa +5 ✓ · thưởng chuỗi ✓ · HP không âm ✓

**Lỗi kinh điển Limbus**: Clash + khắc chế Tội ✓ · đủ mana cast & reset ✓ · creep không cast ✓ · combat luôn kết thúc (thắng/thua/hòa 45s) ✓ · quân chết không xử lý 2 lần ✓

**Mô phỏng trọn ván** 3 seed với hành vi ngẫu nhiên: không crash, vàng không âm, băng ghế ≤ 9, quân ≤ 3 trang bị.

**Ổn định cuối trận (nhóm G)**: `stepCombat` sau khi trận kết thúc không đổi bất kỳ trạng thái nào (không mất máu thêm) ✓ · `finishRound` chỉ áp dụng đúng 1 lần cho 1 vòng, gọi lại bị chặn ✓ · hết trận luôn chuyển sang planning và qua vòng sau ✓ · 20 seed mô phỏng liên tiếp sạch ✓

**Driver UI thực** (kịch bản pointer/click thật): menu → kéo thả bench→sân ✓ · đổi chỗ trên sân ✓ · kéo vào vùng bán ✓ · màn hình kết quả hiện sau trận ✓ · bấm Tiếp Tục qua vòng ✓ · hết 30s tự động giao đấu ✓

## 🗂 Cấu trúc

```
limbus-tactics/
├── index.html          # Trang chơi
├── css/style.css       # Giao diện
├── js/game.js          # Logic game thuần (chạy cả trong Node để test)
├── js/ui.js            # Tương tác & vẽ màn hình
├── js/net.js           # Client multiplayer (WebSocket)
├── server/server.js    # Backend multiplayer (Node thuần, 0 dependency)
└── tests/run_tests.js  # Bộ test tự động
```

## ⏱️ Thời gian & giao diện chuẩn TFT

- **Đếm ngược 30s** khi chuẩn bị → hết giờ tự giao đấu; **trong giao tranh đếm ngược 30s → 0** rồi mới sang **HIỆP PHỤ** (tăng dần, viền vàng pulse).
- **Ẩn cửa hàng khi giao tranh** và **khi đang chọn Lõi EGO** (như TFT) — băng ghế & kho trang bị vẫn dùng được.
- **Kỳ ngộ** hiện trước vòng (modal chặn) + huy hiệu ở HUD cho biết hiệu ứng đang áp dụng trong vòng.
- **Kết thúc trận → đóng băng toàn bộ sân ngay lập tức** (quân ngừng đánh/di chuyển/cast, thanh mana ẩn), giữ nguyên cảnh **3s** rồi tự động qua vòng sau (đối thủ là bot nên không cần chờ ai).
- **Cửa hàng vòng 1-2** mở với tỉ lệ theo cấp hiện tại; vòng 1-1 đánh quái không mua được.
- **Quả cầu quà**: thắng quái từ 1-2 rơi linh kiện + Cầu Xanh; PvE cấp 2+ rơi 2 linh kiện + cầu theo cấp.
- **Fix quái biến mất**: 2 quân cùng ô giờ hiển thị cả hai (không ghi đè chip).
- **Cache-busting** `?v=7` cho js — GitHub Pages luôn nhận bản mới.

## ⚔️ Toán chiến đấu chuẩn TFT

- **Sát thương**: vật lý `AD × 100/(100+Giáp)`, phép `AP × 100/(100+Kháng Phép)`; khuếch đại sát thương (dmgAmp) nhân trước, giảm sát thương nhận vào (drPct) nhân sau.
- **Chí mạng**: sát thương × (1 + critDmg), mặc định +30%.
- **Mana**: không tự hồi theo thời gian (chuẩn TFT) — tăng +10/đòn đòn khi đánh thường, +20 khi hạ gục, và nhận mana theo lượng sát thương gây ra lên mình.
- **Trang bị hệ TFT**: 9 linh kiện (Kiếm B.F, Cung Tơ, Ná Hủy Diệt, Nước Mắt, Giáp Xích, Kháng Phép, Đai Lưng, Xẻng Vàng, Chảo Sắt) — PvE thắng luôn rơi linh kiện.
- **Hiệu ứng trang bị**: Guinsoo (+4% TĐ/đòn), Statikk (sét chuỗi mỗi 3 đòn), Runaan (đánh xạ thêm), Blue Buff (hoàn 30 mana), Archangel (+AP theo thời gian), Morello (thiêu đốt), Sunfire (sương thiêu), Bramble (phản thương), Dragon's Claw (-ST nhận), Titan (cộng dồn giáp/KP), Shojin (+12 mana/đòn đòn), Giant Slayer (+12% ST về quân máu to), Sterak (khiên theo % HP), Ionic (xuyên kháng phép), Rabadon (+30% AP).
