# Kiến trúc hệ thống — Neko Biển (For My Love)

## Tổng quan

Dự án kết hợp **Express.js backend** (`src/web/server`), **React + Vite frontend** (`src/web/client`) và kho ảnh cục bộ (`src/web/cat meme`) với đồng bộ thời gian thực qua Server-Sent Events (SSE).

```
For-my-lv/
├── README.md                  # Tài liệu chính ở đầu repository
├── package.json               # Lệnh chạy nhanh từ thư mục gốc
├── .gitignore                 # Bỏ qua node_modules, dist, log, file tạm
├── docs/                      # Tài liệu kiến trúc & hướng dẫn triển khai
├── src/
│   ├── web/                   # Toàn bộ ứng dụng web Album Cat Meme
│   │   ├── cat meme/          # Thư mục ảnh mèo kết nối trực tiếp
│   │   ├── client/            # Giao diện React + hiệu ứng cuộn 3D
│   │   ├── server/            # Backend Node/Express + SSE + Multer
│   │   └── package.json       # Scripts quản lý client & server
│   └── esp/                   # Dành cho mã nguồn phần cứng ESP32/ESP8266 tương lai
└── util/                      # Tiện ích khởi động, tạo ảnh mẫu & Docker/Render
```

## API Backend (`src/web/server/index.js`)

| Endpoint | Phương thức | Chức năng |
| :--- | :---: | :--- |
| `/api/album` | `GET` | Quét đệ quy thư mục `cat meme`, trả danh sách ảnh, thư mục con & `loveConfig` |
| `/api/events` | `GET` (SSE) | Bắn sự kiện `sync` ngay khi có ảnh thêm/xóa/sửa trong thư mục `cat meme` |
| `/api/images/meta` | `PATCH` | Cập nhật trạng thái thả tim (`favorite`), tiêu đề & ghi chú cho từng ảnh |
| `/api/love-config` | `PUT` | Lưu lời nhắn phong thư, 3 thẻ lật bí mật, trích dẫn & thông điệp cuối trang |
| `/api/folders` | `POST` | Tạo thư mục con mới bên trong `cat meme` |
| `/api/upload` | `POST` | Upload tối đa 20 ảnh/lần trực tiếp vào `cat meme` |
| `/api/health` | `GET` | Kiểm tra trạng thái sống (`{ ok: true, status: "awake" }`) |
| `/media/*` | `GET` | Phục vụ file ảnh từ `cat meme` kèm query cache-busting `?v=mtimeMs` |

## Định hướng mở rộng `src/esp` (Tương lai)

Thư mục `src/esp` được tách sẵn để dễ mở rộng phần cứng IoT (ESP32 / ESP8266):
- Gửi tín hiệu vật lý (nút bấm nhớ bạn / chạm cảm ứng) gọi API tới server để bật thông báo hoặc đổi lời nhắn trên web.
- Đồng bộ ảnh hoặc lời nhắn từ `/api/album` lên màn hình TFT/OLED mini kết nối ESP32.
