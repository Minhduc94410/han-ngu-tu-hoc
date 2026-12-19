# <img src="pwa-luyendoc/icons/192.png" width="40" alt="读"> Học Trung · 汉语学习

[Trang chủ](https://hoctrung.vercel.app/) · [Luyện đọc từ vựng](https://han-ngu-luyen-doc.vercel.app/) · [Kiểm tra tiếng Trung](https://han-ngu-kiem-tra.vercel.app/)

![Sơn thủy hữu tình, một trong tám tranh nền của Học Trung](home/assets/2.webp)

Chọn **Luyện đọc** để nghe từng chữ, từng từ hoặc luyện ngắt câu. Chọn **Kiểm tra** để làm bài, xem lời giải và ôn câu sai. Mỗi ứng dụng mở trong tab riêng và lưu dữ liệu theo thiết bị, trình duyệt và tên miền đang dùng.

[Đăng học liệu](#dang) · [Mẫu đề](#de) · [Mẫu bộ từ](#tu) · [Hướng dẫn học](#hoc) · [Cài đặt và offline](#pwa) · [Sao lưu](#sao-luu) · [Ảnh giao diện](#anh) · [Triển khai](#build) · [Xử lý lỗi](#loi) · [Phiên bản](#lich-su)

<a id="dang"></a>
## Đăng học liệu lên GitHub

**[Đăng JSON từ trang chủ](https://hoctrung.vercel.app/dang-json.html)**

Chọn kho và thư mục, chọn tệp JSON rồi nhập token GitHub có quyền **Contents → Read and write** cho repo `han-ngu-tu-hoc`. Ô thư mục con cho phép tạo đường dẫn như `HSK 3/Bài 01`. Bấm **Đăng lên GitHub và triển khai**. Nếu tên tệp đã có, ứng dụng sẽ hỏi trước khi ghi đè. Xem trạng thái Vercel qua liên kết commit. Khi hoàn tất, mở ứng dụng tương ứng và cập nhật kho.

**Đăng trực tiếp trên GitHub**

1. Đăng nhập GitHub bằng tài khoản có quyền ghi. Mở [json_dekiemtra](https://github.com/Minhduc94410/han-ngu-tu-hoc/tree/main/json_dekiemtra) để đăng đề hoặc [json_tuvung](https://github.com/Minhduc94410/han-ngu-tu-hoc/tree/main/json_tuvung) để đăng bộ từ.
2. Chọn **Add file → Upload files**, kéo tệp `.json` vào trang rồi chọn **Commit changes** trên nhánh `main`. Mỗi tệp chứa một tài liệu. Nội dung đã đẩy lên kho công khai sẽ hiển thị cho mọi người.
3. Để tạo thư mục mới, chọn **Add file → Create new file**, nhập cả đường dẫn như `HSK3/Ngữ pháp/Bài 01.json`, dán nội dung từ một ví dụ bên dưới rồi commit. Dấu `/` phân chia các cấp thư mục.
4. Để sửa, mở tệp và chọn biểu tượng bút chì. Sửa ô tên tệp để đổi tên hoặc sửa nội dung trong trình soạn thảo. Để xóa, mở menu **… → Delete file**. Xác nhận bằng **Commit changes**.
5. Mở danh sách commit trên GitHub và bấm trạng thái bên cạnh commit mới nhất. Trong Vercel, chọn dự án tương ứng → **Deployments**, tìm đúng commit và chờ **Ready**. Nhật ký **Build Logs** ghi tệp sai định dạng và nguyên nhân.
6. Trên điện thoại, mở ứng dụng khi có mạng, vào **Kho đề → Cập nhật kho đề** hoặc **Kho từ vựng → Cập nhật kho từ**. Tìm theo tên, lọc thư mục và kiểm tra số câu hoặc số từ. Bấm **Làm bài** hoặc **Mở bộ từ** để bắt đầu.

Muốn giữ mã bài khi đổi tên hoặc di chuyển tệp, hãy thêm trường `"lessonId": "hsk1-bai-01"` ở cấp ngoài cùng của đối tượng JSON ngay từ lần đăng đầu. Dùng mã riêng cho từng tài liệu trong cùng kho. Với danh sách từ dạng mảng, có thể bọc trong đối tượng có trường `vocab` để thêm mã bài.

Lưu tệp dưới dạng UTF-8, dùng dấu ngoặc kép thẳng, bỏ dấu phẩy cuối danh sách và bỏ các dòng đánh dấu khối mã Markdown. Hệ thống tự tạo `index.json` khi build và bỏ qua tên tệp này cùng các mục bắt đầu bằng dấu chấm. Thư mục mới có thể chứa nhiều cấp và tên tiếng Việt hoặc tiếng Trung.

<a id="de"></a>
## Mẫu đề kiểm tra

Lưu ví dụ thành `json_dekiemtra/HSK1/Chào hỏi.json`.

```json
{
  "title": "Chào hỏi",
  "questions": [
    {
      "id": 1,
      "type": "mcq",
      "prompt": "“你好” có nghĩa là gì?",
      "options": ["Xin chào", "Tạm biệt", "Cảm ơn"],
      "answer": 0
    },
    {
      "id": 2,
      "type": "tf",
      "prompt": "“谢谢” có nghĩa là cảm ơn.",
      "answer": true
    }
  ]
}
```

`questions` bắt buộc có ít nhất một câu. Mỗi câu dùng `id` duy nhất, `type` theo bảng và `prompt` để hiển thị đề bài. `title` đặt tên hiển thị, `subtitle` thêm mô tả. Kho lấy tên tệp khi thiếu tiêu đề. Mọi chỉ số trong mảng bắt đầu từ **0**.

| Loại | Dữ liệu cho câu hỏi |
| --- | --- |
| `mcq` | `options` có ít nhất hai lựa chọn. `answer` là chỉ số đáp án đúng. |
| `tf` | `answer` nhận giá trị JSON `true` hoặc `false`. Có thể bổ sung `correctionZh` và `correctionVi` để giải thích câu sai. |
| `fill`, `cloze` | Điền từ hoặc điền theo ngữ cảnh. Dùng `______` cho mỗi chỗ trống, `bank` cho mảng từ gợi ý và `answer` cho mảng từ đúng theo thứ tự. |
| `match` | `left` và `right` là hai mảng cần ghép. `answer` chứa cặp chỉ số như `[[0,1],[1,0]]`. |
| `reorder` | `tokens` chứa từng mảnh câu. `answer` là thứ tự chỉ số hoặc dùng `answerText` để ghi câu hoàn chỉnh. |
| `reading_q` | Trắc nghiệm đọc hiểu. Dùng `options`, `answer` như `mcq` và đặt `passageId` trùng với `id` của đoạn trong mảng `passages` ở cấp đề. |
| `error_fix` | Đưa câu cần sửa vào `prompt`, đối chiếu với lời giải và tự chấm. |
| `transform` | Đổi cấu trúc câu. Có thể thêm đáp án tham khảo vào `sampleAnswer`. |
| `translate` | Dịch câu theo `direction` là `zh2vi` hoặc `vi2zh`. Dùng `sampleAnswer` để người học đối chiếu. |

Xem các câu mẫu đầy đủ trong `DEFAULT_DATA` của [trình kiểm tra](kiem-tra-tieng-trung.html).

<a id="tu"></a>
## Mẫu bộ từ

Lưu ví dụ thành `json_tuvung/HSK1/Bạn bè.json`.

```json
{
  "title": "Bạn bè",
  "vocab": [
    {
      "word": "朋友",
      "pinyin": "péngyou",
      "hanviet": "bằng hữu",
      "meaning": "bạn bè",
      "exZh": "他是我的朋友。",
      "exVi": "Anh ấy là bạn tôi."
    }
  ],
  "chunks": [
    {
      "chunks": ["他", "是", "我的朋友。"],
      "vi": "Anh ấy là bạn tôi."
    }
  ]
}
```

Mỗi bộ cần có từ hoặc câu luyện đọc. Dạng ngắn nhất là mảng chuỗi như `["你好","谢谢"]`.

| Trường | Cách dùng |
| --- | --- |
| `title` | Tên bộ từ, tùy chọn. |
| `vocab` hoặc `words` | Mảng từ. Mỗi phần tử là chuỗi hoặc đối tượng có `word` hay `hanzi`. |
| `pinyin`, `hanviet`, `meaning` | Phiên âm, âm Hán Việt và nghĩa. Các trường bổ sung này đều tùy chọn. |
| `trad`, `pos`, `etymology` | Chữ phồn thể, từ loại và chiết tự. |
| `cluster`, `clusterName` | Số nhóm và tên nhóm để lọc các từ cùng chủ đề. |
| `exZh`, `exPy`, `exVi` | Câu ví dụ, phiên âm và bản dịch. |
| `chunks` | Mảng câu có dấu `/` giữa các cụm, hoặc mảng đối tượng như ví dụ. Có thể dùng `{"text":"朋友","highlight":true}` để nhấn mạnh một cụm. |

<a id="hoc"></a>
## Học trên từng ứng dụng

**Luyện đọc.** Bấm từng chữ để nghe âm đơn. Dùng nút loa trên thẻ để nghe cả từ, chỉnh tốc độ hoặc số lần lặp. Chọn **Đọc nối tiếp** để nghe nhóm đang xem. Ẩn Pinyin hoặc nghĩa để tự kiểm tra. Trong **Luyện đọc Chunking**, thử đọc từng cụm rồi nghe lại cả câu. Dùng **Nạp từ mới** để dán mã JSON hoặc danh sách văn bản từ bảng tính.

**Kiểm tra.** Vào **Nạp JSON** để mở tệp cá nhân hoặc dán đề. Chọn **Luyện tập** để kiểm tra từng câu hoặc **Thi thử** để chấm sau khi nộp. Chuyển giữa từng câu và danh sách. Dùng **Đánh dấu** để quay lại sau, **Xáo trộn** để đổi thứ tự và **Ôn lại câu sai** sau khi chấm. **Làm lại** bắt đầu lượt mới với đề hiện tại. Sao lưu bài đang làm trước khi đổi đề.

**Không gian học tập.** Chọn hình nền, điều chỉnh độ rõ và cỡ chữ trong phần giao diện. Với bài dài, thử Giấy Tuyên Thành hoặc Thủy Mặc. Dùng phần tập trung để đặt giờ, tạm dừng và tiếp tục. Hết giờ chỉ nhắc bạn nghỉ, bài thi vẫn chờ bạn tự nộp.

**Âm thanh.** Chọn nguồn và nhấn phát. Với tệp cá nhân, chọn nhạc từ thiết bị. Với YouTube, dán đường dẫn video cho phép nhúng và duy trì kết nối mạng. Khi nghe tiếng Trung, chọn giảm nhạc nền để nghe rõ giọng đọc. Âm tổng hợp được tạo trên máy. Sóng sin 40 Hz là âm trầm đơn, điều biến biên độ làm âm mang thay đổi độ lớn 40 lần mỗi giây, còn binaural dùng hai tần số lệch 40 Hz ở hai bên tai nghe stereo. Đây là tùy chọn thử nghiệm theo sở thích nghe.

<a id="pwa"></a>
## Cài đặt và chuẩn bị học offline

Mở từng ứng dụng từ đường dẫn ở đầu trang. Lặp lại các bước cho ứng dụng còn lại để có hai biểu tượng riêng.

- **Android** — mở bằng Chrome, chọn **Cài ứng dụng** hoặc menu **⋮ → Thêm vào màn hình chính** rồi làm theo hướng dẫn.
- **iPhone** — mở bằng Safari, bấm **Chia sẻ → Thêm vào Màn hình chính → Thêm**. Bật tùy chọn mở dưới dạng ứng dụng web nếu có.
- **Máy tính** — mở Chrome hoặc Edge, chọn biểu tượng cài đặt trên thanh địa chỉ khi trình duyệt hỗ trợ.

Mở ứng dụng đã cài khi có mạng. Vào kho và chờ **Sẵn sàng học offline**. Kiểm tra từng tài liệu có nhãn **Đã tải offline**. Bật chế độ máy bay, mở lại ứng dụng và thử một tài liệu khác. Sau khi thêm tài liệu trên GitHub, mở kho khi có mạng và cập nhật lại trên từng thiết bị.

Để lưu tranh nền, mở **Không gian học tập → Giao diện → Tải 8 nền offline**. Chọn **Dọn nền offline** để giải phóng dung lượng. Để lưu nhạc, chọn **Âm thanh → Nhạc cá nhân** và bật **Lưu các tệp mới để nghe ngoại tuyến** trước khi chọn tệp. Các âm nhạc cụ và thiên nhiên trong ứng dụng được mô phỏng bằng Web Audio.

Để nghe chữ Hán khi mất mạng, cài giọng tiếng Trung trên thiết bị và thử phát khi đang offline. Một số giọng đọc cần mạng. Âm tổng hợp và tệp đã lưu cục bộ dùng được khi thiết bị hỗ trợ định dạng âm thanh.

<a id="sao-luu"></a>
## Sao lưu và khôi phục

| Dữ liệu | Tải về | Phục hồi |
| --- | --- | --- |
| Đề, đáp án đã chọn và dấu trang | **Sao lưu bài làm** | **Nạp JSON → Nạp đề / Khôi phục** |
| Bộ từ đang chọn | **Xuất JSON** | **Mở file JSON** |
| Toàn bộ thư viện từ cá nhân | **Sao lưu tất cả** | **Mở file JSON**, xác nhận thay thế thư viện |

Chuyển từ máy tính sang điện thoại bằng cách gửi tệp sao lưu cho chính mình rồi mở ở ứng dụng tương ứng. Tải bản sao trước khi xóa dữ liệu trang web hoặc đổi trình duyệt. Tệp HTML mở trực tiếp và ứng dụng trên Vercel có vùng dữ liệu riêng.

<a id="anh"></a>
## Ảnh giao diện

| Máy tính | Điện thoại |
| --- | --- |
| ![Trang chủ](docs/screenshots/home-desktop.webp) | <img src="docs/screenshots/home-mobile.webp" alt="Trang chủ trên điện thoại" width="180"> |
| ![Kiểm tra](docs/screenshots/quiz-desktop.webp) | <img src="docs/screenshots/quiz-mobile.webp" alt="Kiểm tra trên điện thoại" width="180"> |
| ![Luyện đọc](docs/screenshots/reader-desktop.webp) | <img src="docs/screenshots/reader-mobile.webp" alt="Luyện đọc trên điện thoại" width="180"> |

<a id="build"></a>
## Mã nguồn và triển khai

| Vị trí | Nội dung |
| --- | --- |
| [home](home/) | Trang chọn ứng dụng và tám tranh WebP gốc được vẽ bằng mã cho dự án. |
| [kiem-tra-tieng-trung.html](kiem-tra-tieng-trung.html) và [trinh_luyen_doc_tu_vung.html](trinh_luyen_doc_tu_vung.html) | Hai trình học có thể mở trực tiếp để dùng các chức năng cơ bản. |
| [json_dekiemtra](json_dekiemtra/) và [json_tuvung](json_tuvung/) | Tài liệu công khai của hai kho. |
| [pwa-kiemtra](pwa-kiemtra/) và [pwa-luyendoc](pwa-luyendoc/) | Manifest và biểu tượng cho từng ứng dụng. |
| [scripts](scripts/) | Build, kiểm tra dữ liệu, tạo danh mục, tích hợp giao diện và bộ nhớ ngoại tuyến. |
| [docs/screenshots](docs/screenshots/) | Ảnh giao diện. |

Từ thư mục gốc, dùng Node.js 22 để tạo từng bản trong thư mục đích mới. Đổi tên thư mục đích nếu đã có bản cũ.

```sh
node scripts/build.mjs home dist/home
node scripts/build.mjs quiz dist/quiz
node scripts/build.mjs reader dist/reader
```

Chạy thử bản kiểm tra bằng `python -m http.server 8081 --directory dist/quiz` và mở `http://localhost:8081`. Dùng cổng khác cho mỗi ứng dụng để tách dữ liệu trình duyệt. PWA cần HTTPS hoặc localhost.

Ba dự án Vercel lấy mã từ nhánh `main`. Đặt thư mục gốc ở gốc repo, chọn lệnh `node scripts/build.mjs home`, `node scripts/build.mjs quiz` hoặc `node scripts/build.mjs reader` theo dự án. Thư mục đầu ra mặc định là `dist`. Mỗi ứng dụng nhận một bản HTML, bộ hình nền, manifest, Service Worker và kho dữ liệu riêng khi build.

<a id="loi"></a>
## Xử lý lỗi

| Dấu hiệu | Cách xử lý |
| --- | --- |
| Thiếu đề vừa thêm | Xem commit của bản production, kiểm tra đường dẫn trong Build Logs, sửa tệp rồi commit lại và bấm cập nhật kho. |
| Lỗi JSON | Kiểm tra dấu phẩy, dấu ngoặc, tên trường, mã câu trùng, kiểu đáp án và chỉ số vượt phạm vi. Thử nạp tệp trực tiếp trước khi đăng. |
| Tải offline dừng giữa chừng | Kết nối lại, kiểm tra dung lượng trình duyệt và bấm cập nhật kho để thử lại. |
| Không thấy bài đã lưu | Mở lại đúng trình duyệt, thiết bị và tên miền đã dùng hoặc khôi phục bản JSON gần nhất. |
| Video YouTube báo lỗi | Kiểm tra kết nối và chọn video cho phép nhúng. |
| Không thấy lời mời cài đặt | Mở đường dẫn ứng dụng trong trình duyệt chính và thử menu cài đặt của thiết bị. |

<a id="lich-su"></a>
## Lịch sử phiên bản

- **4.1** — Không gian học tập với tranh nền, âm thanh và hẹn giờ. Trang chủ Học Trung có chế độ sáng và tối.
- **4.0** — Hai kho JSON, danh mục tạo khi build và hai ứng dụng PWA.
- **3.5** — Kiểm tra với mười dạng câu, đánh dấu, xáo trộn và xem từng câu. Bản luyện đọc hỗ trợ nhiều bộ từ, đọc nối tiếp và ngắt cụm.
