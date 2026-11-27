# KẾ HOẠCH CHI TIẾT TRIỂN KHAI BẢN WEB TRƯỚC (*WEB-FIRST BLUEPRINT*): **KÍNH LÚP THÁM HIỂM**

> **Chiến lược:** Làm xuất sắc **Bản Web/PWA trước trong 10 tuần** trên kiến trúc chuẩn (`PixiJS 8 + TypeScript + Spine 2D Pro`), đạt đồng thời **3 mục tiêu cốt lõi**: *(1) Đồ họa 2D tả thực đẹp xuất sắc 60 FPS*, *(2) Cốt truyện không chữ cuốn hút có cao trào cảm xúc*, *(3) Không gian sáng tạo mở cho bé 4–5 tuổi* — đồng thời **giữ sạch 95% mã nguồn để đóng gói thẳng sang iOS & Android (Capacitor)** ngay sau khi bản Web thành công.
>
> **Tài liệu liên quan:** [Bộ Concept Mỹ Thuật & UI](file:///C:/Users/duong/.gemini/antigravity/brain/4cf303c5-38d6-49cd-8233-4c7f1a7c1639/dinh_huong_giao_dien_xuat_sac.md) • [Kế Hoạch Tổng Thể Đa Nền Tảng](file:///C:/Users/duong/.gemini/antigravity/brain/4cf303c5-38d6-49cd-8233-4c7f1a7c1639/KE_HOACH_TONG_THE_DU_AN_KINH_LUP_THAM_HIEM.md)

---

## Phần 1: Rà Soát Kế Hoạch Bản Web (*Web-First Audit*)

Khi chuyển sang **làm bản Web trước**, nếu bê nguyên kế hoạch làm App di động sang sẽ vấp phải **5 lỗ hổng chí mạng**. Dưới đây là kết quả rà soát và giải pháp khóa chặt ngay từ khâu thiết kế:

| # | Lỗ hổng nếu bê nguyên kế hoạch App sang Web | Giải pháp thiết kế lại riêng cho Bản Web |
| :-: | :--- | :--- |
| **1** | **Thiếu sợi dây cốt truyện xuyên suốt:** 6 con vật đứng rời rạc dễ làm bé thấy như "tìm đồ lặp lại", chưa đủ chiều sâu cảm xúc | Xây dựng **Cốt truyện 3 Hồi không chữ** (*Chiếc Đèn Sao Lạc Lối*): mỗi con vật được giúp sẽ làm **khu rừng biến đổi sống động hơn** và góp 1 Mảnh Ánh Sao cho cao trào Bữa Tiệc Đom Đóm |
| **2** | **Người dùng Web bỏ đi nếu phải chờ thanh tải > 5 giây:** Đồ họa 2D tả thực rất dễ nặng 20–40 MB nếu đóng chung 1 cục | Áp dụng **Tải Cuốn Chiếu 3 Đợt**: chỉ tải ~1,5 MB ban đầu (< 2 giây) để chạy **đoạn phim Intro cốt truyện 10 giây**, đồng thời **tải ngầm toàn bộ Màn 1** trong lúc bé đang xem Intro → vào chơi **0 giây chờ đợi!** |
| **3** | **Trình duyệt chặn phát âm thanh lúc mới mở (Autoplay Policy):** Chrome & Safari khóa tiếng nếu chưa có cú chạm | Lồng cú chạm mở khóa âm thanh vào chính cốt truyện: màn mở đầu hiện **Chiếc Kính Lúp Đồng lấp lánh trên thảm rêu** → bé chạm nhặt kính = *mở khóa Web Audio + khởi chạy Intro cốt truyện!* |
| **4** | **Xung đột cử chỉ trình duyệt Mobile & trần RAM Safari (500 MB):** Vuốt xuống bị reload trang, chạm giữ hiện menu lưu ảnh, ảnh to làm sập tab Safari | Khóa CSS `touch-action: none`, chặn zoom/menu chuột phải, thêm **Màn hướng dẫn xoay ngang không chữ** (*Landscape Guard*), nén ảnh **WebP/KTX2**, giới hạn **`DPR ≤ 2`** và `Assets.unload()` giữ RAM **< 280 MB** |
| **5** | **Mất phản hồi rung Haptics trên máy tính (Desktop Web):** Laptop/PC không rung được như iPhone | Bổ sung phản hồi đa giác quan thay thế cho Web PC: **vòng sáng nhịp tim** đập nhanh dần quanh viền kính + **vi chuyển động rung nhẹ 1–2px** + **âm thanh Stereo trái–phải** |

---

## Phần 2: Cốt Truyện Cuốn Hút & Tính Sáng Tạo (*Story Bible & Creative Play*)

### 2.1. Cốt Truyện Không Chữ 3 Hồi: **"Chiếc Đèn Sao Lạc Lối & Bữa Tiệc Đom Đóm"**
Mọi diễn biến đều kể **100% bằng hình ảnh, ánh mắt nhân vật và âm thanh** (phong cách phim ngắn Pixar / Studio Ghibli — trẻ 4–5 tuổi hiểu ngay không cần đọc chữ):

```mermaid
flowchart LR
    A["HỒI 1 (10s): Cơn Gió Tinh Nghịch thổi bay 6 Mảnh Ánh Sao -> Đèn Cổ Thụ tắt, 6 thú giật mình trốn kỹ"] --> B["HỒI 2 (8–10 phút): Bé cầm Kính Lúp soi tìm & giúp 6 bạn thú -> Rừng sáng đẹp dần theo từng mảnh sao"]
    B --> C["HỒI 3 (Cao trào): Kéo mặt trời lặn -> Cú Mèo thắp sáng Đèn Sao -> Bữa Tiệc Nhạc Rừng & Sáng Tạo Mở"]
    C --> D["Gợi mở chương sau: Hạt ánh sao bay thành chòm sao chỉ đường sang 3 Vùng Đất mới"]
```

#### Chi Tiết Kịch Bản Phân Cảnh (*Storyboard*)
* **Màn Mở Đầu (0–3 giây — Mở khóa âm thanh tự nhiên):** Giữa thảm rêu sáng nắng là **Chiếc Kính Lúp Đồng Phép Thuật** đang khẽ rung và phát ra 1 vầng sáng ấm. Bé chạm vào kính lúp để nhặt lên.
* **Hồi 1 — Biến Cố Dễ Thương (10 giây Intro không chữ, kiêm che thời gian tải ngầm Màn 1):**
  * Máy quay lia lên **Cây Sồi Cổ Thụ** nơi treo **Chiếc Đèn Sao Pha Lê** của khu rừng đang sáng lung linh, 6 bạn thú đang vui vẻ chuẩn bị tiệc.
  * Một **Cơn Gió Nhỏ tinh nghịch** *(hình dải lụa mây trắng có đôi mắt cười tít)* bất ngờ xoay tít đi ngang qua → thổi bay **6 Mảnh Ánh Sao** văng ra khắp 6 ngóc ngách của khu rừng!
  * 6 bạn thú giật mình chạy đi trốn kỹ: Thỏ chui xuống hang đất, Sóc chui vào hốc cây, Ếch lặn dưới lá sen dính đầy bùn, Tắc Kè đổi màu trốn lên tán lá, Nhím cuộn tròn trong đống lá thu, Cú Mèo bay lên cành tối.
  * Chiếc Đèn Sao tắt lịm, cả khu rừng trầm lắng lại — chỉ còn **vệt sáng nhỏ và tiếng khẽ động** ở nơi các bạn thú đang nấp. Kính Lúp Đồng từ từ trượt vào khung hình, sẵn sàng theo tay bé!
* **Hồi 2 — Hành Trình Đánh Thức Khu Rừng (Cảnh vật thay đổi sống động theo tiến độ 1/6 → 6/6):**
  * Mỗi lần bé dùng Kính Lúp soi ra, giúp đỡ 1 bạn thú bằng **1 động tác bản năng**, bạn thú nhảy **"Ú ÒA!"**, trao lại **1 Mảnh Ánh Sao** bay vút về gắn vào Chiếc Đèn Sao trên cây cổ thụ, rồi chạy về quây quần dưới gốc cây.
  * **Hiệu ứng "Thế giới sống dậy" theo cốt truyện:**
    * *Tìm được 1–2 thú:* Ánh nắng bình minh rạng rỡ dần, các bông hoa dại dọc sườn đồi tự động bung nở.
    * *Tìm được 3–4 thú:* Bướm bay nhiều hơn, mặt suối lấp lánh ánh vàng; các bạn thú đã tìm thấy ở gốc cây thỉnh thoảng vẫy tay cổ vũ bé.
    * *Tìm được 5 thú:* Bầu trời chuyển sắc **hoàng hôn mật ong ấm áp**, Đèn Sao sáng rực 5/6 cánh hoa ánh sáng, chỉ còn thiếu 1 cánh cuối trên ngọn cây cao nơi **Cú Mèo Trắng** đang gà gật.
* **Hồi 3 — Cao Trào Cảm Xúc & Kết Thúc Êm Ái (Đêm Đom Đóm):**
  * Bé soi thấy Cú Mèo Trắng → **vuốt tay kéo vầng mặt trời lặn xuống sau ngọn đồi** → cả khu rừng chuyển sang **màu xanh tím sao đêm cực đẹp**!
  * Cú Mèo mở đôi mắt vàng sáng rực, vỗ cánh bay một vòng uyển chuyển mang **Mảnh Ánh Sao số 6** đặt vào Đèn Sao → **Đèn Sao bừng sáng tỏa muôn vàn đom đóm bay khắp màn hình!**
  * Cả 6 bạn thú tụ họp dưới ánh đèn mở **Bữa Tiệc Nhạc Rừng**. Khi kết thúc phiên chơi, các hạt ánh sao bay lên trời vẽ thành **3 chòm sao nhỏ** nối sang *Vườn Hạt Đậu*, *Đáy Biển San Hô* và *Vùng Tuyết Cực Quang* (gợi tò mò tự nhiên cho các màn mở rộng).

### 2.2. Hai Không Gian Sáng Tạo Mở Cho Bé 4–5 Tuổi (*Creative Play*)
Để bé chơi đi chơi lại không chán sau khi hoàn thành cốt truyện, game có **2 góc sáng tạo 1 chạm** hòa ngay vào thế giới:
1. **Sáng Tạo "Bữa Tiệc Nhạc Rừng" (Musical Playground):**
   * Dưới gốc Cây Đèn Sao đêm đom đóm, 6 loài vật đứng cạnh 3 đạo cụ thiên nhiên (*Cụm Nấm Phát Sáng — đánh nhịp marimba*, *Chuông Gió Lá — tiếng leng keng*, *Giọt Sương Lá Sen — tiếng nước*).
   * Bé chạm bật/tắt bất kỳ con vật hoặc đạo cụ nào để **tự phối bản nhạc rừng của riêng mình** (toàn bộ 9 lớp âm thanh đồng bộ tuyệt đối **C Major — 92 BPM**, phối kiểu gì cũng hay như nhạc phim hoạt hình!).
2. **Sáng Tạo "Sổ Tay Thám Hiểm Sống" (Interactive Living Scrapbook):**
   * Ngay khi giúp xong 1 bạn thú, xuất hiện 1 nút **Máy Ảnh Gỗ** nhỏ: bé chạm *"Tách!"* để chụp đúng khoảnh khắc vui vẻ của bạn thú dán vào Sổ Tay.
   * Trong trang Sổ Tay cận cảnh 1:1 (như ảnh concept), bé không chỉ chọc ghẹo cho thú phản ứng mà còn có thể **kéo 4–5 món đồ thiên nhiên** (*vòng hoa cúc, chiếc mũ lá sồi, quả dâu tây, đàn bướm nhỏ, đom đóm*) **đội lên đầu hoặc đặt quanh bạn thú** — món đồ tự bám theo chuyển động thở/vẫy tai của con vật! (Tạo cảm giác sáng tạo cá nhân hóa cực kỳ dễ thương mà vẫn giữ 100% thao tác kéo-thả 1 ngón tay!).

---

## Phần 3: Kiến Trúc Đồ Họa Đẹp Xuất Sắc & Mượt 60 FPS Trên Web

### 3.1. Bộ Công Nghệ Web Chuẩn Studio (Sẵn Sàng Xuất iOS & Android)
* **Render Engine:** **PixiJS 8** (tự ưu tiên **WebGPU**, dự phòng mượt **WebGL 2**) + **TypeScript** + **Vite**.
* **Diễn Hoạt 2D Sống Động:** **`@esotericsoftware/spine-pixi-v8`** (hỗ trợ đầy đủ Mesh Deformation nhịp thở + **Spine 4.2/4.3 Physics Constraints** cho tai thỏ, đuôi sóc, lá cây, mũ hoa bé tự gắn!).
* **Hiệu Ứng Ánh Sáng & Kính Lúp (Custom Shader):**
  * `XRayLensFilter` (GLSL/WGSL): cắt xuyên 2 lớp biên mềm (`smoothstep`) + khúc xạ phóng đại nhẹ (`1.07x`) + ánh lóe chạy theo vận tốc di tay + viền phát sáng ấm.
  * `NormalMapLightShader`: ánh sáng ấm đi theo tâm kính lúp tính toán trực tiếp trên **Normal Map** (tạo bằng *Laigter*) của từng con vật → lông thỏ, da ướt ếch, giọt sương **nổi khối 3D sống động ngay trên trình duyệt**!
* **Lưu trữ & Offline:** **PWA (Service Worker)** + **IndexedDB** (lưu tiến trình sưu tầm, ảnh chụp & trang trí Sổ Tay của bé hoàn toàn cục bộ, **0 server, 0 cookie quảng cáo**).
* **Tách sẵn lớp Adapter:** Toàn bộ input, âm thanh, lưu trữ đi qua `IPlatformAdapter` → hôm nay chạy `WebAdapter`, sau này bọc **Capacitor** lên iOS/Android chỉ cần thêm `iOSAdapter` (CoreHaptics + StoreKit 2) và `AndroidAdapter` (VibrationEffect + Amazon/Publisher IAP).

### 3.2. Chiến Lược Tải Cuốn Chiếu 3 Đợt (*3-Stage Progressive Loading*)
Đây là bí quyết giúp game Web **đồ họa cực đẹp chuẩn Retina nhưng mở link lên vào ngay trong 2 giây**:

```mermaid
flowchart LR
    L1["Đợt 1 (~1.5 MB • 1–2 giây): Màn Nhặt Kính Lúp + Intro 10s"] --> L2["Đợt 2 (~8–10 MB • Tải ngầm lúc xem Intro 10s): Nền 5 tầng Màn 1 + 6 Thú + Foley cơ bản"]
    L2 --> L3["Đợt 3 (~3–4 MB • Tải ngầm lúc tìm Thú #1–#2): Sổ Tay 1:1 + Sticker trang trí + 9 Stem Nhạc Đêm"]
```

* **Chuẩn nén tài nguyên Web bắt buộc:**
  * Xuất 2 bộ độ phân giải: `sd` (1x cho điện thoại màn nhỏ/mạng yếu) và `hd` (2x cho màn Retina/Desktop).
  * Nén ảnh bằng **WebP (chất lượng 88–90%)** hoặc **KTX2 (Basis Universal)** cho GPU → giảm ~75% dung lượng so với PNG mà mắt thường không thấy khác biệt.
  * Âm thanh nén **OGG Opus** (Chrome/Firefox/Android) kèm bản dự phòng **M4A/AAC** (Safari iOS/macOS) chuẩn **-18 LUFS**.

---

## Phần 4: Chi Tiết 8 Bước Thực Hiện Bản Web (Lộ Trình 10 Tuần)

Mỗi bước đều có **đầu việc cụ thể, công cụ và tiêu chí nghiệm thu rõ ràng** — hoàn thành xong bước trước mới chốt bước sau:

### Bước 1 (Tuần 1): Khóa Storyboard Cốt Truyện & Chuẩn Bị Hạ Tầng
* **Mục tiêu:** Chốt kịch bản hình ảnh từng giây và dựng sẵn môi trường phát triển trên máy Windows.
* **Các việc cần làm:**
  1. Vẽ sơ đồ phân cảnh (**Storyboard 12 khung tranh nháp**) cho: *Màn nhặt kính lúp → Intro 10s Cơn Gió Nhỏ → 6 cảnh thú → Chuyển hoàng hôn/đêm sao → Bữa Tiệc Đom Đóm*.
  2. Chốt danh sách tài sản chi tiết (*Asset List Sheet*): tổng số lớp nền, 6 loài vật (mỗi loài 7 clip hoạt ảnh), 5 món đồ trang trí Sổ Tay, 9 lớp âm thanh Khu Trại.
  3. Mua 1 tên miền gọn đẹp + thiết lập **Cloudflare Pages** (tự động deploy bản Web preview mỗi lần push code) + kho **GitHub Private (Git LFS)**.
* **Tiêu chí hoàn thành:** Có bảng Asset List khóa số lượng chính xác và 1 link web `preview.tenmien.com` tự động cập nhật.

---

### Bước 2 (Tuần 1–2): Dựng Lõi Kỹ Thuật Web & Bản Greybox Kính Lúp X-Quang
* **Mục tiêu:** Kiểm chứng cơ chế chơi cốt lõi mượt **60 FPS** trên cả máy tính lẫn điện thoại trước khi chi tiền vẽ mỹ thuật đắt đỏ.
* **Các việc cần làm:**
  1. Khởi tạo dự án `Vite + TypeScript + PixiJS 8 + @esotericsoftware/spine-pixi-v8`.
  2. Lập trình `UnifiedInputManager`: hỗ trợ **Chuột PC** (di trực tiếp không offset) và **Cảm ứng Mobile/Tablet** (Offset +1,3 cm, Palm Rejection, khóa kéo tràn trang `touch-action: none`).
  3. Lập trình **Custom Shader Kính Lúp X-Quang 2 lớp** (cắt biên mềm + phóng đại 1,07x + vòng sáng nhịp tim dẫn đường nóng–lạnh) + **Parallax 5 tầng** bằng hình vẽ tạm.
  4. Lập trình `MagneticSnap` (kéo-thả tự hút trong bán kính 25–30%), `LandscapeGuard` (hướng dẫn xoay ngang không chữ) và `WebAudioUnlock` (mở tiếng khi nhặt kính).
* **Tiêu chí hoàn thành (Gate 1 — Tech Demo):** Mở link preview trên **Chrome PC, Safari iPhone và Chrome Android** — soi xuyên lớp và kéo thả chạy ổn định **60 FPS**, không lỗi trượt trang hay kẹt ngón tay.

---

### Bước 3 (Tuần 2–3): Tuyển Chọn Họa Sĩ 2D Qua Bài Test Trả Phí & Khóa Pipeline Web
* **Mục tiêu:** Đảm bảo 100% chất lượng **đồ họa đẹp xuất sắc** đúng 3 bức concept đã chốt trước khi ký gói cả bản đồ.
* **Các việc cần làm:**
  1. Gửi **Art Bible (3 ảnh concept)** + **Quy chuẩn tách lớp 18–25 layer** tuyển chọn 2–3 họa sĩ Senior 2D Illustration (phong cách sách tranh thiên nhiên tả thực mềm).
  2. Đặt hàng **Bài Test Trả Phí (Đợt 1 — 10% ngân sách Art):** Vẽ 1 chú **Thỏ Nâu tách lớp (`.psb`)** + **1 mảnh đồi rêu 2 lớp (bề mặt & hang đất)**.
  3. Đưa thử bài test vào **Spine 2D Pro** (hoặc Animator freelance rig thử) → xuất **Atlas WebP + Normal Map (*Laigter*)** → nạp vào PixiJS 8 kiểm tra độ nét và ánh sáng trượt trên lông thỏ!
* **Tiêu chí hoàn thành:** Thỏ Nâu thở mềm, mắt liếc theo chuột/ngón tay, ánh sáng kính lúp chạy nổi khối trên lông ở 60 FPS → chính thức ký hợp đồng 4 đợt với họa sĩ & animator đạt chuẩn.

---

### Bước 4 (Tuần 3–4): Xây Dựng Vertical Slice & Kid Playtest #1 Qua Link Web
* **Mục tiêu:** Hoàn thiện **100% chất lượng phát hành thương mại** cho lát cắt dọc đầu tiên và kiểm chứng cảm xúc thật của trẻ 4–5 tuổi.
* **Các việc cần làm:**
  1. Sản xuất hoàn chỉnh đoạn **Intro 10 giây Cơn Gió Nhỏ** (bản nháp hoạt ảnh chuyển động mượt) + **1 góc Khu Rừng 5 tầng Parallax** + **2 loài vật hoàn chỉnh 100% (*Thỏ Nâu* & *Ếch Cây Xanh*)**.
  2. Lập trình hoàn chỉnh **Shader Ánh sáng Normal Map**, **Eye Tracking**, hạt bụi phấn nắng, bọt nước rửa bùn cho ếch, hiệu ứng Mảnh Ánh Sao bay về Cây Đèn Sao.
  3. Gửi trực tiếp **link Web Vertical Slice** cho **5 gia đình có bé 4–5 tuổi** mở chơi trên iPad / điện thoại / máy tính (không cần cài app!) và quan sát không gợi ý.
* **Tiêu chí hoàn thành (Gate 2 — Go/No-Go):**
  * Vượt bài test **"Đứng Im 3 Giây"** (cảnh vật thở sống động).
  * Bé tự cầm kính soi trúng thú trong **< 10 giây** và bật cười khi thú "Ú ÒA!" → mở khóa giải ngân Đợt 3 sản xuất toàn bộ Màn 1.

---

### Bước 5 (Tuần 5–7): Sản Xuất Hoàn Chỉnh Màn 1 & Biến Đổi Môi Trường Theo Cốt Truyện
* **Mục tiêu:** Đưa trọn vẹn **6 loài vật** và **mạch biến đổi thiên nhiên (Bình minh → Nắng trưa → Hoàng hôn → Đêm sao)** lên bản Web.
* **Các việc cần làm:**
  1. Hoàn thiện toàn bộ cảnh nền 5 tầng Màn 1 (mở rộng khung 21:9 ↔ 4:3) + hệ thống **cảnh vật sống dậy theo tiến độ** (hoa tự nở ở mốc 2/6, bướm & suối lấp lánh ở mốc 4/6, màu hoàng hôn ở mốc 5/6).
  2. Vẽ tách lớp, Rig Spine Physics + Normal Map + lập trình mini-tương tác cho 4 loài vật còn lại:
     * **Sóc Đỏ** (gõ thân cây + kéo 3 hạt dẻ má phồng).
     * **Tắc Kè Hoa** (chạm quả mọng đổi màu da theo sóng màu shader).
     * **Nhím Gai** (vuốt gạt đống lá bay vật lý + quả táo lăn).
     * **Cú Mèo Trắng** (kéo mặt trời lặn → chuyển Đêm Sao → thắp sáng Cây Đèn Sao & bung đàn đom đóm!).
  3. Hoàn thiện hệ thống **Bướm ánh sáng gợi ý sau 5 giây** và màn **Bản Đồ 4 Vùng Đất** (Màn 2–4 hiển thị dạng chòm sao sắp mở).
* **Tiêu chí hoàn thành (Gate 3 — Alpha):** Chơi trọn mạch cốt truyện từ giây 0 đến khoảnh khắc thắp Đèn Sao không lỗi chặn luồng.

---

### Bước 6 (Tuần 7–8): Xây Dựng 2 Không Gian Sáng Tạo Mở
* **Mục tiêu:** Tạo giá trị chơi lại dài lâu và niềm tự hào sáng tạo cho bé.
* **Các việc cần làm:**
  1. **Sổ Tay Thám Hiểm Sống & Góc Trang Trí:**
     * Chụp khoảnh khắc thú bằng nút **Máy Ảnh Gỗ** (chụp frame thật hoặc pose vui vẻ lưu vào `IndexedDB`).
     * Cận cảnh 1:1 từng loài vật với phản ứng chạm đầu/tai/bụng + **5 món đồ thiên nhiên** (*vòng hoa cúc, mũ lá, dâu tây, bướm, đom đóm*) kéo gắn bám theo xương Spine của con vật!
  2. **Khu Trại Bữa Tiệc Nhạc Rừng:**
     * Thả 6 bạn thú + 3 đạo cụ thiên nhiên quanh gốc Cây Đèn Sao đêm đom đóm; lập trình bộ đồng bộ nhịp **Web Audio Clock (92 BPM)** để mọi chạm bật/tắt vào khớp phách tuyệt đối.
  3. Hoàn thiện **Khóa Phụ Huynh (Parental Gate)** (phép tính người lớn), nút âm lượng, nút đặt lại hành trình và trang thông tin phụ huynh.
* **Tiêu chí hoàn thành:** Bé có thể tự trang trí con vật, tự phối nhạc rừng và tải lại trình duyệt vẫn giữ nguyên toàn bộ bộ sưu tập.

---

### Bước 7 (Tuần 9): Ghép Âm Thanh Foley, Tối Ưu Tốc Độ Tải (< 3 Giây) & Test Đa Trình Duyệt
* **Mục tiêu:** Đẩy độ sống động lên đỉnh điểm và tối ưu kỹ thuật triệt để cho mạng di động & Safari.
* **Các việc cần làm:**
  1. Ghép trọn bộ âm thanh thiên nhiên (tiếng gió, suối, lá sột soạt, tiếng nhai rộp rộp, tiếng nước bắn, tiếng 6 thú dịu nhẹ, 9 stem nhạc đêm C Major — chuẩn **-18 LUFS**).
  2. Triển khai hoàn chỉnh **Tải Cuốn Chiếu 3 Đợt** (Đợt 1 ≤ 1,5 MB; Đợt 2 tải ngầm trong 10s Intro; Đợt 3 tải ngầm khi chơi).
  3. Tối ưu Texture Atlas WebP/KTX2, kiểm tra giải phóng bộ nhớ `Assets.unload()` qua **30 lần chuyển cảnh liên tục** trên Safari iOS (đảm bảo RAM luôn **< 280 MB**).
  4. Kiểm thử toàn diện trên ma trận **4 trình duyệt**: *Chrome Windows/Mac, Safari iPhone & iPad, Chrome Android (máy RAM 3–4 GB), Edge*.
* **Tiêu chí hoàn thành (Gate 4 — Beta Lock):** Mở link trên 4G tải vào màn nhặt kính **≤ 3 giây**, giữ ổn định **60 FPS**, 0 lỗi âm thanh/hiển thị.

---

### Bước 8 (Tuần 10): Đóng Gói PWA, Kid Playtest #2 & Phát Hành Bản Web Chính Thức
* **Mục tiêu:** Tung bản Web hoàn mỹ ra công chúng, kéo người dùng thật và tạo đà chắc chắn sang iOS/Android.
* **Các việc cần làm:**
  1. Hoàn thiện **PWA (`manifest.json` + Service Worker)**: phụ huynh có thể bấm *"Thêm vào Màn hình chính"* để bé mở chơi toàn màn hình Offline như app thật trên cả iPhone và Android.
  2. Tổ chức **Kid Playtest #2 (10–15 bé 4–5 tuổi)** trên đủ thiết bị (laptop, iPad, điện thoại Android) → tinh chỉnh lần cuối tốc độ hoạt ảnh, hitbox và độ rõ manh mối.
  3. Hoàn thiện trang giới thiệu gọn nhẹ cho phụ huynh (Landing section ở trang chủ ngoài màn chơi hoặc sau nút Phụ huynh), ảnh chia sẻ **Open Graph** đẹp mắt, **Privacy Policy chuẩn COPPA** (0 tracking quảng cáo trẻ em) và hỗ trợ **2 ngôn ngữ đầu tiên (Việt – Anh)** cho phần phụ huynh.
  4. **Phát hành Bản Web Chính Thức:**
     * Xuất bản lên tên miền chính (Cloudflare Pages + R2).
     * Quay **3 clip ngắn 20–30 giây** (cảnh soi kính lúp tìm Thỏ, rửa bùn Ếch, thắp Đèn Sao Đom Đóm) đăng TikTok / Facebook Reels / cộng đồng phụ huynh kèm link chơi thử ngay lập tức!
     * Nộp thêm bản chơi thử lên **itch.io / Poki** để đo phản hồi thị trường quốc tế.

---

## Phần 5: Bước Chuyển Tiếp Nhanh Sang iOS & Android (Sau Khi Web Đạt KPI)

Nhờ đi đúng kiến trúc **`PixiJS 8 + TypeScript + Spine + IPlatformAdapter`** ngay từ Tuần 1, khi bản Web đã nhận phản hồi tốt từ phụ huynh (mục tiêu: **≥ 60% bé chơi trọn 6 loài vật** và phụ huynh hỏi mua thêm màn mới), lộ trình đóng gói sang App chỉ còn **3–4 tuần**:

1. **Tuần 11–12 (Bọc Capacitor & Native Polish):** Cắm `iOSAdapter` (**CoreHaptics** + **StoreKit 2 IAP** + `PrivacyInfo.xcprivacy`) và `AndroidAdapter` (**VibrationEffect** + **Amazon/Galaxy IAP**), cắt hoàn toàn mọi mã Web Checkout khỏi bản build App bằng cờ biên dịch.
2. **Tuần 13–14 (Phát hành Store):** Nộp **Apple App Store (iOS/iPadOS Kids Category ≤ 5)** + **Amazon Appstore (Fire Kids)** + **Samsung Galaxy Store** (10 ngôn ngữ metadata).
3. **Pha kế tiếp (Màn 2–4 & Google Play):** Sản xuất Màn 2–4 bán gói mở rộng trên cả Web & App; đồng thời dùng số liệu thực tế từ Web + App Store để ký hợp đồng xuất bản bản **Google Play** hợp pháp qua **Game Publisher uy tín**.

---

### Bảng Tóm Tắt Checklist 10 Tuần Bản Web (Theo Dõi Nhanh)
- [ ] **Tuần 1:** Chốt Storyboard 12 khung + Asset List + tên miền & Cloudflare Pages.
- [ ] **Tuần 1–2:** Xong lõi `PixiJS 8` + Greybox Kính Lúp X-Quang 60 FPS trên PC/Mobile (**Gate 1**).
- [ ] **Tuần 2–3:** Xong Bài Test Trả Phí Thỏ Nâu tách lớp + Spine + Normal Map → chốt họa sĩ.
- [ ] **Tuần 3–4:** Xong Vertical Slice (Intro 10s + Thỏ + Ếch) + **Kid Playtest #1 qua link Web** (**Gate 2**).
- [ ] **Tuần 5–7:** Xong 4 thú còn lại + biến đổi khu rừng từ Bình minh → Đêm Đom Đóm (**Gate 3**).
- [ ] **Tuần 7–8:** Xong 2 không gian sáng tạo (*Sổ Tay Trang Trí Sống* + *Bữa Tiệc Nhạc Rừng*) + Parental Gate.
- [ ] **Tuần 9:** Ghép Audio Foley/Stems (-18 LUFS) + Tải cuốn chiếu 3 đợt (< 3s) + Test 4 trình duyệt (**Gate 4**).
- [ ] **Tuần 10:** Xong PWA Offline + **Kid Playtest #2** + **Ra mắt chính thức Bản Web!**
