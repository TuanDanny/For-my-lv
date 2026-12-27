# Hướng dẫn chạy 24/24 miễn phí & xem trên iPhone

## 1. Link Vercel chạy 24/24 (Đã triển khai)

- **URL chính thức:** https://for-my-lv.vercel.app
- **Mã QR quét bằng iPhone:** [util/neko-bien-qr.png](../util/neko-bien-qr.png)
- Khi thêm ảnh mới vào `src/web/cat meme` và đẩy lên nhánh `main` (hoặc chạy `npx vercel --prod`), script `src/web/scripts/prepare-static.mjs` tự động đóng gói toàn bộ ảnh và lời nhắn vào bản build tĩnh `src/web/client/dist` trên Vercel CDN.

*(Cấu hình dự án trên Vercel: Framework `Vite`, Install Command `npm run install:all`, Build Command `npm run build`, Output Directory `src/web/client/dist`.)*

---

## 2. Xem nhanh trên iPhone khi chung Wi-Fi (Chạy từ máy Windows)
1. Chạy `npm start` tại thư mục gốc (hoặc mở `util/start-album.bat`).
2. Xem địa chỉ `LAN / iPhone access` in ra trên terminal (ví dụ `http://192.168.100.133:3001`).
3. Mở Safari trên iPhone → nhập địa chỉ đó → bấm nút **Chia sẻ (Share)** → **Thêm vào Màn hình chính (Add to Home Screen)** để dùng như ứng dụng riêng.

*(Nếu iPhone chưa truy cập được, kiểm tra Windows Firewall cho phép cổng `3001` trên mạng Private).*

---

## 2. Chạy 24/24 miễn phí qua Cloudflare Tunnel (Giữ nguyên đọc ảnh trực tiếp từ máy Windows)

Phù hợp nhất khi muốn **giữ nguyên đồng bộ thư mục `src/web/cat meme`** trên ổ cứng mà iPhone vẫn vào được qua 4G/5G:

```powershell
# 1. Cài cloudflared miễn phí
winget install --id Cloudflare.cloudflared

# 2. Mở đường hầm tạm thời để test ngay
cloudflared tunnel --url http://localhost:3001
```

Để chạy vĩnh viễn với tên miền riêng miễn phí qua Cloudflare Zero Trust, tạo Named Tunnel trỏ về `http://localhost:3001` và cài dưới dạng Windows Service (`cloudflared service install`).

---

## 3. Đưa lên Cloud Free (Render + UptimeRobot)

Phù hợp khi muốn **tắt máy tính vẫn xem được 24/24 trên iPhone**:
1. Đưa ảnh muốn trưng bày vào `src/web/cat meme` rồi push lên GitHub.
2. Tạo Web Service miễn phí trên **Render** kết nối tới repository `TuanDanny/For-my-lv`:
   - **Build Command**: `npm run install:all && npm run build`
   - **Start Command**: `npm start`
   - **Health Check Path**: `/api/health`
   *(Hoặc dùng cấu hình mẫu trong `util/render.yaml` / `util/Dockerfile`)*
3. Dùng dịch vụ **UptimeRobot** (gói Free) tạo monitor ping tới `https://<your-app>.onrender.com/api/health` mỗi 5–10 phút để giữ server không ngủ sau 15 phút rảnh.

> **Lưu ý:** Gói miễn phí của Render dùng ổ đĩa tạm (*ephemeral*), nên ảnh đẩy sẵn lên GitHub sẽ luôn còn, còn ảnh upload trực tiếp trên web sẽ bị reset khi server khởi động lại.
