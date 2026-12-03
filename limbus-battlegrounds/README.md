# LIMBUS BATTLEGROUNDS

Game PvP đấu trường trên Roblox, lấy cảm hứng từ Limbus Company và thể loại battlegrounds. Mỗi người chơi chọn 1 trong 12 Sinner, mỗi Sinner cầm một vũ khí riêng (katana, đại kiếm, giáo, rìu...) với 4 kỹ thuật riêng biệt.

## Tính năng

- 12 Sinner, mỗi người một vũ khí + bộ 4 kỹ năng riêng.
- **Model vũ khí dựng tự động theo đúng archetype Limbus** (module `WeaponBuilder.lua`): katana cong có tsuba + quấn tay, rapier mũi nhọn có chuông che, giáo dài mũi nhọn, đại kiếm có rãnh fuller phát sáng, zweihander có ricasso, jian có tua, hái cao su có mũi nảy, rìu có lưỡi + gai sau, cleaver... — tự gắn vào tay nhân vật khi spawn, kèm hiệu ứng trail sáng theo màu vũ khí.
- Combo chuột trái 4 đòn, đòn cuối đánh nặng hơn và đẩy lùi đối thủ.
- Kỹ năng phân loại: chém hình cung (Cone), lướt vào cận chiến (Lunge), xoay tròn (AoE), sóng kiếm (Projectile), thế trận tăng damage + tốc độ (Buff/Stance).
- Lướt (Q), đỡ đòn (F, giảm 70% sát thương từ hướng trước), chọn Sinner (T).
- Giao diện phong cách battlegrounds hiện đại (tham khảo Jujutsu Shenanigans): slot kỹ năng bo góc viền màu Sinner, hồi chiêu rút cạn kèm số đếm, thanh máu gradient mượt, kill feed sọc đỏ, bảng chọn Sinner có hover glow.
- Kill feed, thanh máu, thanh kỹ năng hiển thị thời gian hồi chiêu theo thời gian thực.
- Map thành phố LIMBUS CITY dựng tự động, ánh sáng ban ngày sáng rõ: giao lộ nhựa có vạch kẻ, vỉa hè, 24 tòa nhà cao thấp với dãy cửa sổ phát sáng, đèn đường ấm có PointLight, quảng trường marble trung tâm với đài obelisk đỏ + thảm đỏ để PvP, 5 dummy tập luyện, 4 điểm spawn.
- Model vũ khí dựng chi tiết từ parts (katana cong có tsuba + quấn tay, rapier chuông che, giáo có cổ + cánh, đại kiếm guard chữ thập + rãnh fuller, zweihander ricasso, rìu lưỡi + gai, cleaver đinh tán...), tay cầm nghiêng tự nhiên, lưỡi thép sáng thay vì khối neon.

## Điều khiển

| Phím | Hành động |
| --- | --- |
| Chuột trái | Combo chém 4 đòn (đòn 4 là đòn nặng) |
| 1 / 2 / 3 / 4 | 4 kỹ năng của Sinner hiện tại |
| Q | Lướt về phía trước |
| F (giữ) | Đỡ đòn |
| T | Mở bảng chọn Sinner |

## Cách lắp vào Roblox Studio

### Cách 1: Dán thủ công

1. Mở Roblox Studio, tạo Baseplate mới.
2. Tạo các script đúng loại và đúng vị trí sau (nhấn `+` trên thư mục cha, chọn loại script, đặt tên, dán nội dung file tương ứng):

| File trong repo | Vị trí trong Explorer | Loại |
| --- | --- | --- |
| `src/ReplicatedStorage/Shared/Remotes.lua` | ReplicatedStorage → tạo Folder tên `Shared` → ModuleScript `Remotes` | ModuleScript |
| `src/ReplicatedStorage/Shared/SinnerData.lua` | Cùng thư mục `Shared` | ModuleScript |
| `src/ServerScriptService/Main.server.lua` | ServerScriptService → Script `Main` | Script |
| `src/ServerScriptService/MapBuilder.server.lua` | ServerScriptService → Script `MapBuilder` | Script |
| `src/StarterPlayer/StarterPlayerScripts/ClientMain.client.lua` | StarterPlayer → StarterPlayerScripts → LocalScript `ClientMain` | LocalScript |
| `src/StarterPlayer/StarterPlayerScripts/BattleUI.client.lua` | StarterPlayer → StarterPlayerScripts → LocalScript `BattleUI` | LocalScript |

3. Nhấn Play (F5) để thử. Dummy tập luyện nằm ở 4 góc sân để test sát thương.

Lưu ý: `MapBuilder` chỉ cần chạy một lần để dựng map. Nếu muốn giữ map cố định, chạy Play một lần rồi copy các phần do nó tạo ra trong Workspace vào place, hoặc cứ để script chạy mỗi lần vào game.

### Cách 2: Rojo (khuyến khích khi code nhiều)

```bash
rojo serve default.project.json
```

Rồi dùng plugin Rojo trong Studio để Connect.

## Tùy chỉnh

- Sửa `SinnerData.lua` để đổi tên kỹ năng, sát thương, hồi chiêu, màu và độ dài vũ khí của từng Sinner. Trường `M1Range` (không bắt buộc) chỉnh tầm đánh thường của vũ khí dài.
- Sửa các hằng số đầu file `Main.server.lua` (`M1`, `DASH`, `BLOCK`, `BASE_WALKSPEED`) để cân bằng combat.
- Sửa `MapBuilder.server.lua` để đổi kích thước sân (`ARENA_SIZE`), số dummy, màu ánh sáng.

## Hướng phát triển tiếp theo

- Thêm animation vung kiếm thật (upload animation, thay hiệu ứng arc hiện tại).
- Âm thanh chém/trúng đòn bằng `SoundService`.
- Nút cảm ứng cho mobile.
- Ranked / phòng đấu, sau đó dựng map theo phong cách đồi Ver. 1 của Móng Rồng nếu muốn bám sát canon Limbus.
