# 🌐 Multiplayer Server — Limbus Tactics

Server nhỏ **không cần cài đặt gì thêm** (Node.js thuần, không dependency).

## Chạy server

```bash
cd limbus-tactics
node server/server.js
```

Mặc định chạy ở cổng **8080**. Đổi cổng: `PORT=9000 node server/server.js`

## Cách chơi multiplayer

1. Một người **chạy server** ở trên (máy của họ, hoặc dịch vụ host Node bất kỳ: Render, Railway, fly.io...).
2. Tất cả mọi người mở game, ở **Menu → 🌐 MULTIPLAYER**.
3. Nhập **địa chỉ server**:
   - Cùng máy/WiFi: `ws://<IP-máy-chạy-server>:8080` (ví dụ `ws://192.168.1.5:8080`)
   - Host trên Render/Railway: `wss://<tên-app>.onrender.com`
4. Chủ phòng bấm **TẠO PHÒNG** → nhận **mã phòng 4 ký tự** (vd: `K7QM`).
5. Bạn bè nhập mã → **VÀO PHÒNG**. Danh sách người chơi hiện trực tiếp.
6. Chủ phòng bấm **▶ BẮT ĐẦU ĐẤU** → cả phòng chơi cùng lúc, seed chung (cùng cửa hàng roll, cùng quái).
7. Mỗi vòng, **HP thật + board thật** của từng người được đồng bộ: bảng lobby bên phải hiển thị HP bạn bè, và các vòng PvP **đấu với board thật của một người trong phòng** (không phải bot random). Ai bị loại hiện ☠, người sống cuối = Vô địch #1.

## Kiến trúc

- **Server chỉ là relay nhẹ**: giữ phòng theo mã, chuyển tiếp `summary` (HP/alive/round/board ≤ 9 quân) giữa các người chơi. Không mô phỏng game trên server → chiếm ~0 CPU.
- Mỗi client tự chạy engine của mình (đã có sẵn trong `js/game.js`), nên không đồng bộ frame-by-frame cần độ trễ thấp.
- Heartbeat 30s tự ngắt kết nối chết; chủ phòng rời → tự chuyển chủ phòng cho người tiếp theo.

## Test tự động

```bash
node tests/run_tests.js   # 78/78 PASS (kèm nhóm H: hiệu ứng 3★ 5-cost + mana cuối trận)
```

Lưu ý: GitHub Pages chỉ host file tĩnh — file server này cần chạy trên máy/máy chủ riêng của bạn (local hoặc dịch vụ deploy Node). Trên mạng internet cần dùng `wss://` (TLS) — Render/Railway/fly.io cấp sẵn.
