---
name: ops-cost-finops-cloud-rightsizing
description: >-
  Kích hoạt khi: Chi phí Cloud/VPS hàng tháng tăng cao nhưng lượng người dùng thực tế không tăng tương ứng. Rà soát và tối ưu hóa hóa đơn hạ tầng Cloud/VPS theo tư duy FinOps: phát hiện máy chủ nhàn rỗi (Over-provisioned), ổ đĩa/IP/Snapshot mồ côi, giảm chi phí băng thông (Egress) bằng CDN/R2 và cân đối chiến lược lưu trữ dài hạn. Đầu ra: Bảng kiểm kê chi phí Cloud phân theo dịch vụ và môi trường.
---

# Tối ưu chi phí hạ tầng Cloud/VPS (FinOps) cắt giảm tài nguyên dư thừa

> **Nhóm chuyên môn:** Hạ tầng Cloud, VPS, DevOps & SecOps | **Repository:** `vbc-official/ops-cost-finops-cloud-rightsizing`

## 1. Khi nào kích hoạt
- Chi phí Cloud/VPS hàng tháng tăng cao nhưng lượng người dùng thực tế không tăng tương ứng.
- Doanh nghiệp có nhiều dự án cũ, môi trường dev/staging chạy 24/7 gây lãng phí.
- Hóa đơn phát sinh nhiều khoản phí ẩn từ băng thông ra ngoài (Data Transfer Egress), NAT Gateway hoặc Snapshot cũ không ai xóa.

## 2. Căn cứ pháp lý & Chuẩn nghiệp vụ
- FinOps Foundation Framework (Inform - Optimize - Operate) về quản trị chi phí đám mây.
- AWS/Cloud Well-Architected Cost Optimization Pillar (Right-sizing, Elastic/Scheduled Shutdown, Storage Tiering).
- Nguyên tắc Đo lường trước khi cắt giảm: dựa trên dữ liệu sử dụng CPU/RAM/Disk tối thiểu 14-30 ngày.

## 3. Dữ liệu đầu vào cần thu thập
| Thông tin cần có | Mô tả & Yêu cầu cụ thể |
| :--- | :--- |
| **Hóa đơn Cloud chi tiết 1-3 tháng gần nhất** | Phân rã chi phí theo Compute, Storage, Bandwidth/Egress, Managed DB, Load Balancer. |
| **Dữ liệu sử dụng tài nguyên (14-30 ngày)** | Mức sử dụng CPU/RAM đỉnh (peak) và trung bình của từng VPS/VM. |
| **Danh sách môi trường & dịch vụ** | Phân loại rõ Production, Staging, Dev, Test và các dự án đã ngừng hoạt động. |
| **Ngân sách & Mức độ sẵn sàng (SLA)** | Mức chi phí mục tiêu và những hệ thống tuyệt đối không được ảnh hưởng hiệu năng. |

## 4. Quy trình thực hiện từng bước
### Bước 1: Kiểm kê hóa đơn và gắn nhãn (Tagging) theo dự án/môi trường
  - Phân loại toàn bộ tài nguyên đang tính tiền theo từng dự án và môi trường (Prod/Staging/Dev) để tìm ra hạng mục chiếm 80% chi phí.
  - Liệt kê tất cả tài nguyên không có chủ sở hữu hoặc thuộc về dự án đã kết thúc.

### Bước 2: Dọn dẹp tài nguyên mồ côi (Zombie Resources)
  - Tìm và xóa các ổ đĩa (Unattached Volumes/EBS) không còn gắn vào máy chủ nào, địa chỉ IP tĩnh (Elastic IP) không sử dụng và các Load Balancer rỗng.
  - Rà soát các bản Snapshot/AMI/Backup thủ công cũ từ nhiều năm trước và thiết lập chính sách xóa tự động theo vòng đời.

### Bước 3: Cân chỉnh kích thước (Right-sizing) và lập lịch tắt mở môi trường phụ
  - Đối với các VPS có CPU peak < 20% và RAM peak < 40% trong suốt 30 ngày: hạ cấp (downsize) xuống gói phù hợp hơn hoặc gộp nhiều dịch vụ nhẹ chạy chung Docker trên một VPS.
  - Thiết lập lịch tự động tắt (Auto-stop) các máy chủ Dev/Staging ngoài giờ hành chính và cuối tuần (tiết kiệm ~65% chi phí compute cho môi trường phụ).

### Bước 4: Cắt giảm chi phí băng thông (Egress) và lưu trữ
  - Chuyển lưu trữ và phân phối file tĩnh/ảnh/video từ AWS S3/VPS có phí Egress cao sang Cloudflare R2 (miễn phí Egress) hoặc bật Cloudflare CDN cache tối đa cho tài nguyên tĩnh.
  - Chuyển dữ liệu log/backup ít truy cập sang tầng lưu trữ lạnh (Glacier / Infrequent Access) và bật nén dữ liệu trước khi lưu.

### Bước 5: Thiết lập cảnh báo ngân sách (Billing Alerts) và rà soát định kỳ
  - Cài đặt Billing Alarm ở các mốc 50%, 80%, 100% ngân sách tháng để phát hiện sớm trường hợp bị tấn công tăng tải hoặc vòng lặp gọi API tốn tiền.
  - Lập lịch rà soát FinOps hàng quý để duy trì hiệu quả chi phí lâu dài.

## 5. Công thức & Quy tắc kiểm soát
- Công thức tiết kiệm Auto-schedule: Tắt máy chủ Staging/Dev từ 19:00 đến 08:00 và cả Thứ 7, Chủ nhật giảm số giờ chạy từ 730 giờ/tháng xuống còn ~240 giờ/tháng (tiết kiệm ~67%).
- Quy tắc Đệm an toàn Right-sizing: Không hạ cấp VPS xuống mức khiến RAM peak vượt quá 75% dung lượng mới để tránh rủi ro OOM khi có tải đột biến.
- Luôn kiểm tra kỹ Snapshot trước khi xóa Unattached Volume để tránh mất dữ liệu lịch sử còn cần dùng.

## 6. Lỗi thường gặp & Checklist nghiệm thu
### Lỗi thực tế cần tránh
- [!] Xóa nhầm ổ đĩa hoặc máy chủ chưa gắn tag mà không kiểm tra kỹ xem có đang chạy cronjob ngầm hay lưu dữ liệu cũ hay không.
- [!] Hạ cấp VPS Production quá sát ngưỡng RAM dẫn đến sập hệ thống khi chạy tác vụ backup hoặc xuất báo cáo cuối tháng.
- [!] Quên đặt Billing Alert dẫn đến bị lộ API Key hoặc lỗi code gọi dịch vụ Cloud tạo hóa đơn hàng nghìn USD mới phát hiện.

### Checklist đầu ra bắt buộc
- [ ] Bảng kiểm kê chi phí Cloud phân theo dịch vụ và môi trường.
- [ ] Danh sách tài nguyên mồ côi (Unattached Disks, Unused IPs, Old Snapshots) đã dọn dẹp.
- [ ] Kế hoạch Right-sizing và lịch Auto-stop cho môi trường Dev/Staging kèm số tiền tiết kiệm ước tính.
- [ ] Cấu hình Billing Alerts đang bật trên tài khoản Cloud.
