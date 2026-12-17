# ESP Hardware Module (Tương lai)

Thư mục này dành sẵn cho mã nguồn **ESP32 / ESP8266** sẽ phát triển trong tương lai để kết nối với nền tảng web tại `src/web`.

## Ý tưởng tích hợp dự kiến
- **Nút bấm vật lý gửi thương nhớ**: Bấm nút trên ESP32 gọi HTTP POST tới server để hiển thị lời nhắn bất ngờ cho người thương.
- **Màn hình mini TFT/OLED**: Lấy danh sách lời nhắn hoặc ảnh từ endpoint `/api/album` để hiển thị trên góc bàn làm việc.
- **Đèn hiệu trạng thái**: Nháy nhẹ màu xanh biển / xanh lá khi có ảnh mới được thêm vào album.
