# Neko Biển — For My Love 🌊🌿🐱

Góc album **Cat Meme** phong cách **Landing Page 3D** lãng mạn, bất ngờ và tò mò dành tặng người thương — phối màu **Trắng sương – Xanh lá xô thơm – Xanh biển biếc**, tương thích mượt mà trên cả máy tính và **iPhone**.

---

## Cấu trúc dự án

```text
For-my-lv/
├── README.md                  # Tài liệu chính của repository
├── package.json               # Lệnh điều phối chạy nhanh từ thư mục gốc
├── .gitignore                 # Bỏ qua node_modules, dist, file tạm
├── docs/                      # Tài liệu kiến trúc & hướng dẫn triển khai 24/24
│   ├── ARCHITECTURE.md
│   └── DEPLOY.md
├── src/
│   ├── web/                   # Ứng dụng Web Album (React + Vite + Express)
│   │   ├── cat meme/          # Thư mục ảnh mèo kết nối trực tiếp realtime
│   │   ├── client/            # Giao diện Landing Page 3D & Lightbox/Slideshow
│   │   ├── server/            # Backend API, SSE file watcher & Upload
│   │   └── package.json
│   └── esp/                   # Khu vực dành cho phần cứng ESP32/ESP8266 tương lai
└── util/                      # Tiện ích khởi chạy nhanh, Docker, Render & tạo ảnh mẫu
    ├── start-album.bat
    ├── seed-coastal-memes.py
    ├── Dockerfile
    └── render.yaml
```

---

## Điểm nổi bật

- **Mở đầu bất ngờ:** Phong thư niêm phong bí mật có thể mở bung và xem lại từ thanh Dock.
- **3 Mảnh ghép tò mò:** Ba tấm thẻ lật 3D chứa lời nhắn riêng tư (tùy chỉnh tên người yêu, chữ ký & nội dung ngay trên web).
- **Hiệu ứng cuộn 3D mượt mà:** Dải ảnh uốn cong 3D trôi liên tục, 4 khung ảnh nổi xoay theo nhịp cuộn trang, lưới Masonry dựng góc 3D & nghiêng theo chuột.
- **Kết nối trực tiếp thư mục `src/web/cat meme`:** Thêm, xóa hoặc chia thư mục con trong máy là album tự động cập nhật realtime qua SSE.
- **Tối ưu iPhone:** Lưới 2 cột gọn mắt, thanh lọc vuốt ngang, hỗ trợ vuốt chuyển ảnh, nút chạm nhanh & lưu ra màn hình chính (*Add to Home Screen*).
- **Hộp quà cuối trang:** Mở ra lời chúc bí mật kèm hiệu ứng hoa giấy nhẹ nhàng.

---

## Trải nghiệm trực tuyến (Vercel 24/24) & Mã QR

- **Link web chạy 24/24 trên Vercel:** https://for-my-lv.vercel.app
- **Mã QR quét vào thẳng trang:** [util/neko-bien-qr.png](util/neko-bien-qr.png) *(hoặc bấm nút **Mã QR** trên thanh công cụ để tải mã QR & thiệp khung ảnh)*

---

## Cách chạy nhanh (Cục bộ kết nối folder `cat meme`)

### 1. Cài đặt thư viện & build giao diện
```bash
npm run install:all
npm run build
```

### 2. Khởi chạy web
```bash
npm start
```
Hoặc trên Windows có thể mở trực tiếp file `util/start-album.bat`.

- **Máy tính:** `http://localhost:3001`
- **iPhone (cùng Wi-Fi):** mở địa chỉ `LAN / iPhone access` hiển thị trên terminal.

---

## Tài liệu chi tiết
- Kiến trúc & API: [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md)
- Đưa lên chạy 24/24 miễn phí (Cloudflare Tunnel / Render Free): [docs/DEPLOY.md](docs/DEPLOY.md)
- Kế hoạch mở rộng phần cứng ESP: [src/esp/README.md](src/esp/README.md)
