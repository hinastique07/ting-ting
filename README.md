# Ting Ting

Ai cũng cần bạn giúp, nhưng không phải ai cũng là người bạn nghĩ.

**Chơi ngay:** https://hinastique07.github.io/ting-ting/

Ting Ting là game web cho cuộc thi Cosmo Hacks. Bạn là sinh viên năm nhất, nhận những lời nhờ vả qua điện thoại và phải tự trả lời hai câu hỏi: **có đúng người không, và chuyện có thật không?** "Ting ting" là tiếng báo có tiền về tài khoản.

*Ting Ting is a web game about phone scams that target students in Vietnam. Every request for help raises two questions: is this really the person you know, and is the story true? The game is in Vietnamese for now.*

## Có gì trong game

- Hai cách chơi: bản nhanh 5 phút, và ván 9 tháng (khoảng 25 phút, tự lưu, chơi tiếp được).
- Cả game là một chiếc điện thoại: Tin nhắn, Điện thoại, Ngân hàng, Danh bạ, Bảng tin, Cổng trường, Ghi chú, Cài đặt.
- 12 lời nhờ từ 6 người quen. Mỗi ván trộn lại chuyện nào thật, chuyện nào giả. Từ chối nhầm người cần thật cũng phải trả giá.
- Mỗi lần gọi xác minh mất một ca làm. Bạn phải tự nghĩ ra nên gọi cho ai.
- Vụ nào cũng có ít nhất một cách xác minh ra sự thật.
- Kẻ lừa đảo nhớ chiêu bạn từng sập và dùng lại.
- Cuối game, bạn đọc hồ sơ hắn viết về bạn và xem lại những quyết định sai.

Game có cảnh giả danh công an và ép chuyển tiền. Đoạn đó có nút bỏ qua.

## Cài lên điện thoại

- **Android:** mở link bằng Chrome, bấm "Cài lên máy".
- **iPhone:** mở link bằng Safari, bấm Chia sẻ, chọn "Thêm vào MH chính".

Mở game một lần khi có mạng, sau đó chơi được cả khi mất mạng.

## Chạy trên máy

Tải code về rồi bấm đúp `index.html`. Hai lệnh dưới đây cần Node.js: lệnh đầu kiểm tra luật chơi, lệnh sau cho máy chơi hàng nghìn ván để xem luật có cân bằng không.

```
node rules.test.js
node simulate.js
```

## Code gồm những gì

Game viết bằng HTML, CSS và JavaScript thuần, không dùng thư viện ngoài.

| File | Việc |
|---|---|
| `cases.js` | 12 lời nhờ: lời nhắn, bằng chứng, câu trả lời khi xác minh |
| `content.js` | Nhân vật, tin nhắn hằng ngày, cao trào, kết cục |
| `rules.js` | Luật chơi: tiền, điểm quan hệ, ca làm, trộn ván theo mã |
| `apps.js` | Tám app trong điện thoại |
| `game.js` | Diễn biến ván chơi, lưu ván và xử lý nút bấm |
| `rules.test.js`, `simulate.js` | Kiểm tra luật chơi và độ cân bằng |
| `manifest.webmanifest`, `sw.js` | Giúp cài như app và chơi khi mất mạng |

## Công cụ AI đã dùng

Claude (Anthropic) hỗ trợ lên ý tưởng và thiết kế luật, viết code, và viết nháp phần lớn lời thoại.
