# Ting Ting

Ai cũng cần bạn giúp, nhưng không phải ai cũng là người bạn nghĩ.

**Chơi ngay:** https://hinastique07.github.io/ting-ting/

Ting Ting là game web 5 phút cho cuộc thi Cosmo Hacks. Bạn là sinh viên năm nhất, nhận những lời nhờ vả qua điện thoại và phải tự trả lời hai câu hỏi: **có đúng người không, và chuyện có thật không?** "Ting ting" là tiếng báo có tiền về tài khoản.

*Ting Ting is a 5-minute web game about phone scams that target students in Vietnam. Every request for help raises two questions: is this really the person you know, and is the story true? The game is in Vietnamese for now.*

## Có gì trong game

- Ba lời nhờ trong một tuần. Có chuyện thật, có chuyện giả, và từ chối nhầm người cần thật cũng phải trả giá.
- Mỗi lần xác minh mất một ca làm, nên bạn phải chọn kiểm tra ai.
- Vụ nào cũng có ít nhất một cách xác minh ra sự thật.
- Kẻ lừa đảo đổi câu mở đầu ở cao trào theo cái bẫy bạn đã sập.
- Cuối game, bạn xem lại từng quyết định và các manh mối.

Game có cảnh giả danh công an và ép chuyển tiền. Đoạn đó có nút bỏ qua.

## Cài lên điện thoại

- **Android:** mở link bằng Chrome, bấm "Cài lên máy".
- **iPhone:** mở link bằng Safari, bấm Chia sẻ, chọn "Thêm vào MH chính".

Mở game một lần khi có mạng, sau đó chơi được cả khi mất mạng.

## Chạy trên máy

Tải code về rồi bấm đúp `index.html`. Kiểm tra luật chơi (cần Node.js):

```
node rules.test.js
```

## Code gồm những gì

Game viết bằng HTML, CSS và JavaScript thuần, không dùng thư viện ngoài.

| File | Việc |
|---|---|
| `content.js` | Lời thoại và dữ liệu của từng vụ, tách khỏi code |
| `rules.js` | Luật chơi: tiền, điểm quan hệ, ca làm |
| `game.js` | Vẽ màn hình và xử lý nút bấm |
| `rules.test.js` | Kiểm tra luật chơi |
| `manifest.webmanifest`, `sw.js` | Giúp cài như app và chơi khi mất mạng |

## Công cụ AI đã dùng

Claude (Anthropic) hỗ trợ lên ý tưởng và thiết kế luật, viết code của phiên bản đầu tiên, và viết nháp phần lớn lời thoại.
