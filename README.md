# ATG Tournament UI

Giao diện mẫu để tổ chức giải Liên Quân Mobile, thể thức tham khảo giải chuyên nghiệp Việt Nam (ĐTDV): vòng tròn 2 lượt BO5, playoffs nhánh thắng – nhánh thua, chung kết tổng BO7, Global Ban Pick.

Tách riêng khỏi web ATG (`ATG-Repository`).

**Xem trực tiếp:** https://tienanhkz.github.io/ATG-Tournament-UI/ (khán giả) · https://tienanhkz.github.io/ATG-Tournament-UI/admin.html (ban tổ chức)

## Trang

| File | Nội dung |
| --- | --- |
| `index.html` | Trang giải cho khán giả: trận đang live, tiến độ giải, lịch thi đấu theo ngày (bấm trận xem kết quả từng ván và tướng bị khóa), bảng xếp hạng, nhánh playoffs, luật giải |
| `admin.html` | Bảng điều khiển ban tổ chức: nhập kết quả từng ván (tỉ số tự cộng), cấm chọn, thiết lập thể thức (vòng tròn / loại trực tiếp, BO3/5/7, bật tắt Global Ban Pick), hồ sơ đăng ký đội |
| `support.js` | Bộ chạy nhỏ cho định dạng trang thiết kế (`{{hole}}`, `<sc-for>`, `<sc-if>`, `setState`) |
| `design/` | Bản gốc trên canvas thiết kế (`*.dc.html`, `canvas.json`) |

Tên đội, tỉ số và hồ sơ là **dữ liệu mẫu**. Các chỗ trong ngoặc vuông như `[GIẢI THƯỞNG]`, `[TÊN TRỌNG TÀI]` là chỗ điền thông tin thật.

## Chạy thử

```
python -m http.server 8769
```

Mở http://localhost:8769. Không cần cài gì thêm; font tải từ Google Fonts.

Dữ liệu trận hiện viết trong `renderVals()` của từng trang. Khi làm thật nên tách ra file JSON (ví dụ `data/matches.json`).
