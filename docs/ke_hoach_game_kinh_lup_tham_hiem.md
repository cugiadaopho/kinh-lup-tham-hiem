# Bản Thiết Kế & Kế Hoạch Thực Hiện: **Kính Lúp Thám Hiểm** (*Peekaboo Explorer*)

> [!NOTE]
> **Mục tiêu sản phẩm:** Trò chơi thám hiểm động vật trên **iOS & Android** dành cho trẻ **4–5 tuổi** — lấy **Giao diện & Mỹ thuật Xuất Sắc (chuẩn Apple Design Award)** làm mũi nhọn hàng đầu, kết hợp thao tác dễ tuyệt đối bằng **1 ngón tay**, con vật **2D tả thực mềm sống động như thật**, 0 chữ viết, 0 quảng cáo theo dõi, đạt chuẩn duyệt **App Store Kids Category (5 & Under)** và **Google Play Families / Teacher Approved**.
>
> Xem chi tiết bộ concept trực quan & quy chuẩn mỹ thuật tại: [dinh_huong_giao_dien_xuat_sac.md](file:///C:/Users/duong/.gemini/antigravity/brain/4cf303c5-38d6-49cd-8233-4c7f1a7c1639/dinh_huong_giao_dien_xuat_sac.md).

---

## Phần 1: Kịch Bản Chi Tiết Các Màn Chơi

### 1.1. Vòng Lặp Trải Nghiệm Cốt Lõi (Core Loop)

```mermaid
flowchart LR
    A["Mở app (0 menu phức tạp)"] --> B["Chọn Bản Đồ bằng hình ảnh"]
    B --> C["Nghe & thấy manh mối rung rinh"]
    C --> D["Di 1 ngón tay soi Kính Lúp X-Quang"]
    D --> E["Rung Haptics nóng-lạnh dẫn tới thú"]
    E --> F["Tương tác 1 động tác giúp bạn thú"]
    F --> G["Phản ứng Ú ÒA sống động + Foley"]
    G --> H["Lưu vào Sổ Tay Sống & Khu Trại"]
    H --> I{"Đã đủ 6 thú?"}
    I -- "Chưa" --> C
    I -- "Đủ 6 thú" --> J["Chơi Dàn Nhạc Thú & Chúc Ngủ Ngon"]
```

### 1.2. Quy Chuẩn Thao Tác Cho Bé 4–5 Tuổi (UX Rules)
* **Một cử chỉ chủ đạo:** Đặt 1 ngón tay xuống và rê đi = Kính Lúp X-Quang. Không đổi nút, không cần 2 ngón.
* **Kính lệch trên ngón tay (Offset Lens):** Tâm kính lúp nằm cao hơn đầu ngón tay ~1,2–1,5 cm để ngón tay bé không che mất con vật đang soi.
* **Nam châm hút đồ (Magnetic Snap):** Khi kéo thức ăn/đồ vật giúp thú, thả trong bán kính rộng ~25–30% quanh đích là đồ vật tự hút mượt vào tay thú.
* **Chống tì lòng bàn tay (Palm Rejection):** Luôn khóa theo ngón chạm đầu tiên, bỏ qua các chạm vô tình ở mép màn hình.
* **Gợi ý không lời sau 5 giây:** Nếu bé chưa tìm thấy manh mối mới, một chú bướm ánh sáng tự bay tới đậu lên vị trí con vật đang trốn và làm bụi lá rung nhẹ.

---

### 1.3. Màn 1 (Bản MVP — Miễn Phí): **Khu Rừng Nắng Sớm** (6 Loài Vật)
*Bối cảnh:* Một khu rừng tranh màu nước tả thực với 3 tầng nhìn rõ: **tầng tán cây – tầng mặt đất/bụi cỏ – tầng lòng đất/mặt hồ**.

| # | Loài vật | Manh mối bên ngoài | Nhìn xuyên qua Kính Lúp X-Quang | Thao tác 1 bước của bé | Phản ứng "Ú ÒA!" sống động |
| :-: | :--- | :--- | :--- | :--- | :--- |
| 1 | **Thỏ Nâu Rừng** | Ụ đất khẽ nhúc nhích, 3 dấu chân nhỏ dẫn xuống hang | Xuyên mặt đất thấy đường hầm ấm áp có thỏ nâu đang ôm bụng đói, tai cụp nhẹ | **Kéo củ cà rốt** mọc gần đó thả vào miệng hang | Thỏ nhảy vọt lên mặt đất, vẫy đôi tai dài rung rinh, mũi khịt khịt và gặm rộp rộp |
| 2 | **Sóc Đỏ Đuôi Xù** | Vỏ hạt dẻ rơi lộp bộp từ thân cây sồi xuống cỏ | Xuyên vỏ thân cây thấy sóc đang cuộn chiếc đuôi xù ngủ gật trong hốc | **Gõ nhẹ 2 cái ("cốc cốc")** lên thân cây | Sóc giật mình thò mặt ra ngơ ngác, bé kéo 3 hạt dẻ → sóc nhét phồng hai bên má cực cưng |
| 3 | **Ếch Cây Xanh** | Bong bóng nước nổi bập bềnh dưới tán lá sen + tiếng *"ộp"* nhỏ | Xuyên lá sen thấy chú ếch xanh bị dính bùn kín lưng, mắt chớp chớp | **Chà ngón tay** qua lại lên lưng ếch | Bọt nước long lanh nổ lốp bốp, ếch sạch bóng da ướt mượt nhảy qua 3 lá sen bắn tia nước |
| 4 | **Tắc Kè Hoa** | Một tán lá xanh bỗng... có đôi mắt tròn đảo qua lại | Kính lúp chiếu sáng lộ rõ đường vân da tắc kè đang ngụy trang lẫn vào cành | **Chạm vào quả mọng** màu đỏ/vàng/tím cạnh đó | Tắc kè phóng lưỡi ăn quả rồi bộ da chuyển dần sang đúng màu quả đó theo sóng màu mượt mà |
| 5 | **Nhím Gai Nhỏ** | Đống lá vàng khô phập phồng kèm tiếng ngáy *"khò khò"* | Xuyên lớp lá thấy chú nhím cuộn tròn như quả cầu lông gai đang thở đều | **Vuốt ngang** gạt đống lá bay tung tóe | Nhím duỗi thẳng người, rùng mình làm mấy chiếc lá và 1 quả táo đỏ văng ra rồi cười tít mắt |
| 6 | **Cú Mèo Trắng** *(Kết màn)* | Hai đốm mắt vàng nhấp nháy trong bóng râm cành cao | Kính lúp soi sáng bộ lông vũ trắng muốt của cú mèo đang ngáp dài | **Vuốt kéo mặt trời** xuống đường chân trời | Rừng chuyển hoàng hôn dịu mắt rồi lên sao đêm; cú mèo xòe cánh bay lượn 1 vòng, vẫy chào chúc ngủ ngon |

> [!TIP]
> Nhịp chuyển từ **nắng sáng → hoàng hôn → đêm sao** ở nhân vật số 6 tạo một **điểm dừng tự nhiên sau ~10–15 phút**, giúp phụ huynh dễ kết thúc giờ chơi mà bé không quấy khóc.

---

### 1.4. Các Màn Mở Rộng (Bán Trọn Gói IAP 1 Lần Sau Khóa Phụ Huynh)

#### Màn 2: **Vườn Cỡ Hạt Đậu** *(Thế giới tí hon sau nhà — 6 loài)*
1. **Kiến Thợ:** Soi xuyên tổ đất thấy kho bánh → kéo que củi bắc cầu qua vũng nước giúp đoàn kiến khiêng mảnh bánh về tổ.
2. **Bọ Rùa Chấm Đỏ:** Soi dưới kẽ lá ướt thấy bọ rùa bị lật ngửa chân khua khoắng → chạm lật lại → bọ rùa xòe cánh bay vòng quanh.
3. **Ốc Sên Vườn:** Soi xuyên vỏ xoắn thấy ốc sên rụt cổ nhát gan → chạm nhẹ giọt sương rơi xuống → ốc sên thò hai chiếc râu tò mò nhìn theo ngón tay bé.
4. **Sâu Bướm Hóa Bướm:** Soi xuyên chiếc kén lá thấy đôi cánh màu rực rỡ bên trong → vuốt nhẹ chiếc kén mở ra → bướm chúa xòe cánh rải bụi phấn hoa.
5. **Ong Mật Lông Xù:** Soi sâu vào bên trong nụ hoa khép → chạm nhẹ làm cánh hoa bung nở → ong mật vỗ cánh vo ve bay đi thu phấn.
6. **Đom Đóm Đêm:** Vuốt tắt chiếc đèn vườn → cả bãi cỏ tối xuống, bé chạm gom các đốm sáng để cả đàn đom đóm thắp sáng khu vườn.

#### Màn 3: **Đáy Biển San Hô** *(6 loài đại dương)*
1. **Cá Hề Cam:** Soi xuyên bụi hải quỳ đung đưa → vuốt nhẹ rẽ xúc tu chơi trốn tìm cùng đàn cá hề con.
2. **Rùa Biển Xanh:** Soi dưới đám rong rêu → vuốt gạt rong quấn trên mai → rùa bơi uyển chuyển nổi bong bóng nước.
3. **Bạch Tuộc Đổi Màu:** Soi xuyên hốc đá san hô thấy bạch tuộc đang giả dạng tảng đá → chạm chơi "ú òa" khiến bạch tuộc phun đám mây mực tím vui mắt rồi ló ra cười.
4. **Sao Biển Đỏ:** Soi dưới lớp cát mịn đáy biển → vuốt cát sang hai bên → sao biển bật dậy nhảy múa chậm rãi.
5. **Cá Ngựa Tí Hon:** Soi xuyên rừng cỏ biển tìm cá ngựa đang móc đuôi ẩn mình → kéo bong bóng ánh sáng dẫn cá ngựa bơi về đàn.
6. **Sứa Pha Lê (Kết màn):** Chạm nhẹ các chú sứa trong suốt → mỗi cú chạm phát sáng đổi màu kèm tiếng chuông nước êm dịu.

#### Màn 4: **Vùng Tuyết Trắng** *(6 loài xứ lạnh)*
1. **Cáo Bắc Cực:** Ngụy trang trắng xóa trong tuyết, chỉ lộ chóp mũi đen qua kính lúp → vuốt tuyết rơi để cáo nhảy vồ tuyết siêu đáng yêu.
2. **Chim Cánh Cụt Con:** Soi sau tảng băng trong suốt → kéo cá nhỏ dẫn cánh cụt trượt bụng xuống dốc tuyết về với bố mẹ.
3. **Hải Cẩu Bông:** Soi xuyên lớp băng mặt hồ thấy hải cẩu bơi dưới nước → chạm gõ nhẹ hố băng → hải cẩu ngoi đầu lên vỗ vây thích thú.
4. **Gấu Trắng Bắc Cực:** Soi vào hang tuyết thấy gấu mẹ & gấu con → kéo tấm khăn/cá tuyết → gấu con lăn tròn trong tuyết.
5. **Tuần Lộc Sừng Nhánh:** Soi qua màn sương mù trắng xóa → vuốt tan sương lộ bộ sừng treo quả mọng đỏ rực.
6. **Cú Tuyết & Cực Quang (Kết màn):** Vuốt tay vẽ trên bầu trời đêm để **Cực Quang (Aurora)** tỏa sáng xanh tím rực rỡ khi cú tuyết sải cánh bay qua.

---

### 1.5. Không Gian Thưởng Chung: **Sổ Tay Thám Hiểm Sống & Khu Trại**
* **Sổ Tay Cận Cảnh (Living Field Guide):** Chạm vào bất kỳ con vật nào đã tìm thấy để phóng to cận cảnh 1:1. Mắt con vật dõi theo ngón tay bé; chạm vào tai, bụng, đuôi, chân sẽ có **phản ứng sinh học thật** (ví dụ: chạm vào râu thỏ thì mũi rung, chạm mai rùa thì rụt cổ, chạm bụng ếch thì phồng cổ kêu *"ộp"*).
* **Khu Trại Dàn Nhạc Thiên Nhiên:** Thả các con vật đã thu thập lên thảm cỏ. Chạm bật/tắt từng con — mỗi con phát ra một giai điệu hòa âm theo nhịp (ví dụ: ếch đánh nhịp trầm, cú hú giai điệu, sóc gõ nhịp hạt dẻ) giúp bé tự phối bản nhạc rừng của riêng mình.

---

## Phần 2: Phương Án Công Nghệ (iOS & Android)

### 2.1. Lựa Chọn Game Engine Tối Ưu

| Tiêu chí | **Unity 6 (2D URP)** — *Khuyến nghị #1* | **Godot 4.x** — *Phương án thay thế #2* | Flutter + Flame *(Không khuyến nghị)* |
| :--- | :--- | :--- | :--- |
| **Độ sống động 2D như thật** | **Xuất sắc:** URP 2D Lights, Normal Map, Shader Graph, Particle System, Spine/Live2D chính chủ | **Rất tốt:** `PointLight2D`, Normal Map, Bone2D/Polygon2D, hỗ trợ Spine | Yếu về mesh deformation, 2D lighting & skeletal animation |
| **Rung Haptics iOS/Android** | Tích hợp chín muồi (plugin CoreHaptics + VibrationEffect hoặc viết Native Bridge Swift/Kotlin rất gọn) | Cần plugin cộng đồng hoặc tự viết native module GDExtension | Có gói `core_haptics` tốt nhưng yếu mảng game 2D |
| **Thanh toán IAP & Build Store** | **Mạnh nhất:** Unity IAP hỗ trợ sẵn StoreKit 2 (iOS) & Google Play Billing v7+ | Cần plugin ngoài cho StoreKit 2 / Google Billing | Tốt cho app UI, tốn công cho game |
| **Chi phí bản quyền** | **Miễn phí** (Unity Personal nếu doanh thu/vốn < 200.000 USD/năm) | **Miễn phí 100%** (MIT License mãi mãi) | Miễn phí |

> [!IMPORTANT]
> **Chốt phương án công nghệ theo mục tiêu Giao diện Xuất Sắc:** **Unity 6 (2D URP) + C# + Spine 2D Pro**. Đây là tổ hợp duy nhất đáp ứng trọn vẹn cả 5 yêu cầu chất lượng cao nhất: **5 tầng Parallax mượt 60fps**, **Custom Shader kính lúp khúc xạ quang học**, **Ánh sáng động `Light2D` + Normal Map trượt trên lông/da**, **Physics Constraints tự động cho tai/đuôi/lông**, và quy trình xuất bản **iOS/Android + IAP** ổn định.

---

### 2.2. Kiến Trúc Kỹ Thuật Cốt Lõi

```mermaid
flowchart TD
    subgraph Input["Lớp Tương Tác (1 Ngón Tay + Chống Chạm Nhầm)"]
        T1["Touch Controller (Single-finger Lock + Palm Rejection)"]
        T2["Offset Lens Position (+1.3 cm trên ngón tay)"]
    end

    subgraph Visual["Lớp Đồ Họa 2D Tả Thực (Unity 2D URP)"]
        V1["Lớp Bề Mặt (Bụi lá, đất, mặt nước)"]
        V2["Lớp Ẩn X-Quang (Hang, đáy hồ, con vật) qua SpriteMask / Custom Shader"]
        V3["2D Light + Normal Map (Ánh sáng kính lúp trượt trên lông/da)"]
        V4["Skeletal + Mesh Rig + Procedural Eye Tracking"]
    end

    subgraph Feedback["Lớp Xúc Giác & Âm Thanh"]
        F1["Haptics Manager (CoreHaptics iOS / VibrationEffect Android)"]
        F2["Foley Audio Engine (Stereo Panning theo tọa độ X)"]
    end

    subgraph Compliance["Lớp Lưu Trữ & Tuân Thủ Kids Store"]
        C1["Offline JSON Save (0 server, 0 tracking SDK)"]
        C2["Parental Gate + StoreKit 2 / Play Billing IAP"]
    end

    T1 --> T2
    T2 --> V2
    T2 --> V3
    T2 --> V4
    T2 --> F1
    V4 --> F2
    C2 --> C1
```

### 2.3. Giải Pháp Kỹ Thuật Cho 5 Tính Năng Then Chốt

1. **Hiệu ứng Kính Lúp X-Quang 2 Lớp (60 FPS trên mọi máy):**
   * Dùng **2 Layer kết hợp Custom 2D Shader (URP Shader Graph)**:
     * Vùng ngoài kính lúp hiển thị *Lớp Bề Mặt* (cỏ, đất, lá, mặt nước có phản chiếu).
     * Bên trong bán kính `R` quanh tâm kính lúp, shader nội suy mềm (`smoothstep`) làm trong suốt *Lớp Bề Mặt*, lộ ra *Lớp Ẩn* (hang thỏ, đáy hồ, con vật), đồng thời cộng thêm **hiệu ứng phóng đại nhẹ 1,08x (lens refraction)** và **viền sáng thủy tinh mỏng** → cảm giác cầm kính lúp thật cực kỳ thuyết phục.
2. **Hệ thống Rung "Nóng – Lạnh" (Proximity Haptics):**
   * Tính khoảng cách `d` từ tâm kính lúp tới con vật ẩn gần nhất. Khi `d < ngưỡng kích hoạt`, phát xung rung ngắn kiểu nhịp tim: càng gần, chu kỳ rung càng nhanh (từ 0,8 giây → 0,2 giây) và độ sắc (sharpness) rõ hơn.
   * **iOS:** Native Swift bridge gọi `CoreHaptics` (độ mượt cực cao trên iPhone 8 trở lên).
   * **Android:** Native Kotlin bridge gọi `VibrationEffect.createOneShot` (API 26+) / `Composition` (API 30+), tự động bỏ qua êm ái trên thiết bị không có motor rung tốt.
3. **Âm Thanh Tự Nhiên & Không Gây Mệt Tai Trẻ:**
   * Sử dụng kỹ thuật **Layered Ambience** (gió, chim xa, nước chảy ở mức -18 dB êm dịu) + **Stereo Panning** nhẹ (nếu con vật trốn bên trái màn hình, tiếng sột soạt nghe rõ hơn ở loa trái).
   * Toàn bộ âm thanh nén **Vorbis / ADPCM**, giữ mức âm lượng cân bằng (Limiter) để không có tiếng nổ lớn làm trẻ giật mình.
4. **Kiến Trúc Sạch Tuyệt Đối Cho Luật Trẻ Em (Privacy-by-Design):**
   * **0 SDK quảng cáo, 0 SDK analytics/tracking** (không cài Firebase Analytics, Facebook SDK, AdMob...).
   * Toàn bộ tiến trình sưu tầm thú lưu cục bộ bằng file JSON mã hóa nhẹ trên máy.
   * Đóng gói sẵn module **Parental Gate** (hiển thị phép tính ngẫu nhiên như *"24 + 13 = ?"* hoặc *"Nhập năm sinh của bố mẹ"*) chặn trước mọi nút: Mua gói mở rộng, Khôi phục giao dịch (Restore Purchases), Link Chính sách quyền riêng tư.
5. **Tối Ưu Dung Lượng & Hiệu Năng Đa Thiết Bị:**
   * Hỗ trợ tỷ lệ màn hình linh hoạt từ **iPhone tai thỏ (19.5:9)** đến **iPad (4:3)** bằng hệ thống Camera Safe Area mở rộng cảnh nền (không bị viền đen 2 bên).
   * Nén ảnh **ASTC** + đóng gói tài nguyên từng bản đồ mở rộng bằng **Unity Addressables** để bộ cài ban đầu gọn nhẹ (< 120–150 MB), chạy mượt trên máy Android RAM 3–4 GB và iPad đời cũ.

---

## Phần 3: Pipeline Mỹ Thuật & Diễn Hoạt — Để 2D Nhìn "Như Thật & Sống Động"

Muốn con vật 2D **không bị cứng như hoạt hình vector phẳng**, mà phải có cảm giác **mềm mại, có khối, có sức sống thật** (như tranh sách thiên nhiên cao cấp bước ra đời thực), cần áp dụng quy trình 5 lớp sau:

### 3.1. Định Hướng Mỹ Thuật: **"Naturalistic Storybook 2D" (Tả Thực Mềm)**
* **Tỷ lệ giải phẫu thật + Ánh mắt thân thiện:** Vẽ đúng cấu trúc cơ thể, dáng đứng, hoa văn lông, vảy, mai và màu sắc tự nhiên của loài thật (giúp bé 4–5 tuổi nhận diện được đúng con vật ngoài đời), nhưng giữ đường nét bo mềm ấm áp và đôi mắt có **đốm sáng long lanh (catchlight)** để tạo cảm giác hiền lành, gần gũi — tránh kiểu ảnh chụp ghép khô cứng (dễ gây hiệu ứng *uncanny valley* làm trẻ sợ).
* **Cọ vẽ chất liệu hữu cơ (Textured Brushwork):** Dùng cọ vẽ lông thú, cọ màu nước khô, cọ chấm hạt cho rêu/đất/vỏ cây (trong Photoshop hoặc Procreate) thay vì tô màu trơn (flat color).

### 3.2. Chuẩn Tách Lớp (Layering) Cho Mỗi Con Vật
Mỗi con vật được họa sĩ vẽ ở độ phân giải cao (gấp 2x kích thước hiển thị thực tế, thường 1024–2048px) và **tách thành 15–25 lớp chồng khớp lên nhau** (vẽ thừa phần khớp nối để khi xoay không bị hở khoảng trắng):
* **Nhóm Đầu:** Đầu, Tai trước, Tai sau, Mõm/Mũi, Hàm dưới (nếu ăn/kêu), **Tròng trắng + Đồng tử tách riêng + Mí mắt trên/dưới** (để chớp mắt & liếc mắt theo ngón tay).
* **Nhóm Thân:** Lưng/Ngực (vẽ liền khối để biến dạng nhịp thở), Bụng, Chỏm lông cổ/bờm.
* **Nhóm Chi & Đuôi:** Chân trước/sau trái–phải (chia đùi & bàn chân), Đuôi (chia 2–3 đoạn xương để uốn lượn mềm).

### 3.3. Bộ Công Cụ Diễn Hoạt (Rigging & Animation)
* **Giai đoạn MVP (Chi phí 0 đồng):** Dùng **Unity 2D PSD Importer + Unity 2D Animation**. Nhập trực tiếp file `.psb` từ Photoshop, tự động tạo xương (Bone), lưới đa giác (Mesh) và trọng số da (Skin Weights) ngay trong Unity.
* **Giai đoạn nâng cấp chất lượng Studio:** Dùng **Spine 2D Pro** (~379 USD mua đứt 1 lần, không phí hàng tháng nếu doanh thu < 500.000 USD/năm). Lợi thế lớn nhất của Spine 4.2+ là **Physics Constraints** — chỉ cần gắn thông số vật lý lên tai thỏ, đuôi sóc, râu cá, lông vũ là chúng tự động rung lắc, có quán tính cực kỳ tự nhiên mỗi khi con vật cử động.

### 3.4. "5 Vũ Khí Bí Mật" Tạo Cảm Giác Con Vật Đang Sống Thật

| Lớp hiệu ứng | Cách làm kỹ thuật | Cảm giác mang lại cho bé 4–5 tuổi |
| :--- | :--- | :--- |
| **1. Nhịp thở Mesh (Breathing)** | Biến dạng lưới phần ngực và bụng phồng–xẹp theo chu kỳ sin 2,5–3,5 giây ngay cả khi đứng yên | Nhìn vào biết ngay con vật *đang sống, đang thở*, không phải bức tranh tĩnh |
| **2. Mắt nhìn theo ngón tay (Eye Tracking)** | Script ~15 dòng dịch chuyển nhẹ layer đồng tử trong giới hạn hốc mắt hướng về tọa độ ngón tay/kính lúp | Khoảnh khắc **"WOW" mạnh nhất**: bé có cảm giác bạn thú đang nhìn thẳng vào mình! |
| **3. Chớp mắt & Vi chuyển động ngẫu nhiên** | Timer ngẫu nhiên: 2–5 giây chớp mắt 1 lần; thỉnh thoảng khịt mũi, vểnh tai, rung đuôi không lặp máy móc | Loại bỏ cảm giác vòng lặp robot, tạo cá tính thật cho từng loài |
| **4. Ánh sáng 2D + Normal Map** | Dùng tool miễn phí **Laigter** tạo bản đồ độ nổi (Normal Map) từ ảnh con vật → kết hợp `Light2D` gắn trên Kính Lúp | Khi bé soi kính lúp đi ngang qua, ánh sáng trượt bóng lên từng thớ lông, da ướt của ếch, mai rùa — **2D mà nổi khối như thật** |
| **5. Phản ứng môi trường & Foley thật** | Khi thú nhảy: bóng đổ dưới đất co giãn theo độ cao, lá cỏ gần đó nghiêng theo gió, giọt nước/lá rơi có vật lý + tiếng động thật | Con vật gắn chặt vào thế giới xung quanh chứ không bị "dán lơ lửng" lên nền |

> [!TIP]
> **Gợi ý quy trình nếu team nhỏ (1–2 người) muốn tiết kiệm thời gian mỹ thuật:** Có thể dùng AI ở khâu **tạo bảng ý tưởng (concept), nghiên cứu tư thế giải phẫu và màu sắc ánh sáng**, sau đó họa sĩ **vẽ tay lại và tách lớp thống nhất bằng cùng 1 bộ cọ (brush set)** trong Photoshop/Procreate. Cách này vừa đảm bảo 24 loài vật nhìn cùng 1 thế giới nhất quán 100%, vừa sạch hoàn toàn về bản quyền thương mại.

---

## Phần 4: Kế Hoạch Thực Hiện Chi Tiết (Lộ Trình 14 Tuần Ra Mắt MVP)

### 4.1. Bản Đồ Tiến Độ Tổng Thể

```mermaid
flowchart LR
    P1["GĐ 1 (Tuần 1–2): Prototype Kỹ Thuật & UX 1 Ngón Tay"] --> P2["GĐ 2 (Tuần 3–5): Art Direction & Vertical Slice 2 Thú"]
    P2 --> P3["GĐ 3 (Tuần 6–9): Sản Xuất Trọn Bộ Màn 1 (6 Thú) + Sổ Tay"]
    P3 --> P4["GĐ 4 (Tuần 10–12): Âm Thanh, Haptics, Playtest Bé 4–5 Tuổi"]
    P4 --> P5["GĐ 5 (Tuần 13–14): Tuân Thủ Kids Store & Phát Hành"]
```

### 4.2. Kế Hoạch Hành Động Từng Tuần

#### Giai đoạn 1: Khung Kỹ Thuật & Thử Nghiệm Thao Tác (Tuần 1–2)
* **Mục tiêu:** Chứng minh cảm giác soi Kính Lúp X-Quang + Rung Nóng/Lạnh thực sự gây thích thú ngay cả khi mới dùng hình vẽ nháp (greybox).
* **Công việc chính:**
  * Khởi tạo dự án **Unity 6 (2D URP)**, thiết lập Git, cấu hình build thử lên 1 máy iPhone và 1 máy Android ngay từ tuần 1.
  * Code hệ thống `TouchInputController` (Offset Lens + Palm Rejection + Magnetic Snap).
  * Viết Shader Kính Lúp X-Quang 2 lớp (có viền sáng & phóng đại nhẹ 1,08x).
  * Tích hợp cầu nối `HapticsManager` (CoreHaptics iOS + VibrationEffect Android) chạy thử cảm giác rung "nhịp tim" tăng dần.
* **Đầu ra (Milestone 1):** Bản build cài trên điện thoại thật, di tay soi xuyên lớp giả lập và cảm nhận rõ độ rung dẫn đường mượt 60fps.

#### Giai đoạn 2: Chốt Phong Cách 2D Tả Thực & "Lát Cắt Dọc" (Tuần 3–5)
* **Mục tiêu:** Hoàn thiện **100% chất lượng thương mại cho 2 con vật đầu tiên** (ví dụ: *Thỏ Nâu* và *Ếch Cây Xanh*) trên 1 góc rừng mẫu để khóa chuẩn chất lượng mỹ thuật trước khi sản xuất hàng loạt.
* **Công việc chính:**
  * Chốt bảng màu, bộ cọ vẽ tả thực mềm, tỷ lệ nhân vật so với cảnh nền.
  * Vẽ tách lớp chuẩn (15–25 layer) cho Thỏ Nâu & Ếch Cây + nền 2 lớp (Mặt đất/Lá sen + Hang/Đáy nước).
  * Rig xương + Mesh biến dạng thở + Eye Tracking + tạo Normal Map thử ánh sáng kính lúp (`Light2D`).
  * Lập trình hoàn chỉnh 2 mini-tương tác (Kéo cà rốt & Chà rửa bọt bùn) kèm particle nước/đất.
* **Đầu ra (Milestone 2 — Vertical Slice):** Đưa bản chơi thử 2 con vật này cho **2–3 bé 4–5 tuổi chơi thử lần 1** để quan sát xem bé có tự hiểu cách soi kính lúp trong 10 giây đầu mà không cần người lớn nhắc hay không.

#### Giai đoạn 3: Sản Xuất Trọn Bộ Màn 1 + Sổ Tay & Khu Trại (Tuần 6–9)
* **Mục tiêu:** Hoàn thiện toàn bộ nội dung bản MVP **Khu Rừng Nắng Sớm**.
* **Công việc chính:**
  * Hoàn thiện bản đồ Khu Rừng toàn cảnh (hỗ trợ cả tỷ lệ iPhone rộng lẫn iPad 4:3, camera lia mượt không chóng mặt).
  * Vẽ, tách lớp, rig và lập trình tương tác cho **4 loài vật còn lại**: *Sóc Đỏ, Tắc Kè Hoa, Nhím Gai, Cú Mèo Trắng* (kèm hiệu ứng chuyển nắng → hoàng hôn → đêm sao).
  * Xây dựng **Sổ Tay Thám Hiểm Sống** (chế độ xem cận cảnh 1:1 chạm tương tác từng bộ phận) và **Khu Trại Dàn Nhạc Thú**.
  * Xây dựng cơ chế **Bướm gợi ý không lời** (tự xuất hiện sau 5 giây nếu bé loay hoay).
* **Đầu ra (Milestone 3 — Feature Complete):** Chơi trọn vẹn từ đầu tới cuối 1 phiên ~10–15 phút không lỗi chặn luồng.

#### Giai đoạn 4: Đánh Bóng, Âm Thanh Foley & Playtest Thực Tế (Tuần 10–12)
* **Mục tiêu:** Nâng độ "thật và sống động" lên tối đa và sửa sạch mọi điểm gây khó cho tay bé.
* **Công việc chính:**
  * Thiết kế & ghép toàn bộ âm thanh tự nhiên: tiếng lá, tiếng nước, tiếng nhai, tiếng kêu thật dịu nhẹ của 6 loài, âm thanh 6 nhạc cụ hòa âm ở Khu Trại.
  * Cân chỉnh lại độ nhạy rung Haptics, độ sáng bóng đổ, tốc độ hoạt ảnh (chậm rãi, mượt mà cho mắt trẻ 4–5 tuổi).
  * **Playtest chuẩn với 5–10 bé 4–5 tuổi (quan trọng nhất):** Ghi lại mọi chỗ bé bấm hụt, bấm nhầm, chờ lâu hoặc mất kiên nhẫn → mở rộng hitbox, tăng lực hút nam châm, tinh chỉnh gợi ý.
  * Tối ưu hóa bộ nhớ RAM, thời gian khởi động (< 3 giây) và test nhiệt độ máy trên iPhone cũ / Android tầm trung.
* **Đầu ra (Milestone 4 — Beta Ready):** Bản Beta mượt mà, trẻ 4–5 tuổi tự chơi trọn phiên mà không cần bố mẹ hướng dẫn.

#### Giai đoạn 5: Hoàn Thiện Tuân Thủ Kids Store & Phát Hành (Tuần 13–14)
* **Mục tiêu:** Qua duyệt **App Store Kids Category (5 & Under)** và **Google Play Families** ngay vòng đầu.
* **Công việc chính:**
  * Lập trình **Parental Gate** (khóa phụ huynh) + khung **IAP Mở khóa gói mở rộng** (chuẩn bị sẵn giao diện "Sắp ra mắt" hoặc tích hợp sẵn Màn 2 nếu anh muốn bán ngay từ ngày 1).
  * Tạo trang web tĩnh miễn phí (GitHub Pages / Cloudflare Pages) chứa **Chính sách quyền riêng tư (Privacy Policy)** chuẩn COPPA/GDPR-K và email hỗ trợ phụ huynh.
  * Thiết kế bộ hình ảnh Store (Icon nổi bật hình kính lúp + mắt con vật sống động, 5–6 Screenshot và 1 Video Preview 30 giây quay cảnh tay soi kính lúp làm con vật "Ú òa!" — cực kỳ thu hút phụ huynh).
  * Nộp bản phát hành lên **Apple App Store Connect** và **Google Play Console** (khai báo chuẩn *Data Not Collected*, chọn đúng độ tuổi ≤ 5, đăng ký xét duyệt **Google Play Teacher Approved**).
* **Đầu ra (Milestone 5 — Launch):** Game chính thức lên sóng trên cả iOS & Android!

---

### 4.3. Gợi Ý Nhân Sự & Ước Tính Chi Phí Cho Mục Tiêu "Giao Diện Xuất Sắc" (Bản MVP)

* **Cấu trúc nhân sự chuẩn chất lượng cao (3 vai trò cốt lõi, ưu tiên 60% ngân sách cho Mỹ thuật & Diễn hoạt):**
  1. **1 Senior 2D Illustrator (chuyên sách tranh tả thực):** Vẽ nền 5 tầng Parallax, 2 lớp X-quang, UI vật liệu gỗ–da–đồng và 6 con vật tách 18–25 lớp chuẩn Retina (quyết định 70% ấn tượng thị giác!).
  2. **1 2D Animator (Spine 2D Pro) / Technical Artist:** Rig xương, lưới thở, Physics Constraints cho tai/đuôi/lông, tạo Normal Map và cân ánh sáng `Light2D`.
  3. **1 Lập trình viên Unity 2D URP (C# + Shader):** Phụ trách Shader Kính Lúp quang học, Eye Tracking, Haptics iOS/Android, âm thanh Foley, Parental Gate & build Store.
  *(Có thể thuê gói âm thanh tự nhiên Foley bản quyền từ Sound Designer ngoài.)*
* **Chi phí cứng tối thiểu để lên Store (chưa tính công nhân sự):**
  * Tài khoản **Apple Developer Program:** 99 USD/năm (bắt buộc có máy Mac hoặc dịch vụ Mac cloud để build iOS).
  * Tài khoản **Google Play Console:** 25 USD (đóng 1 lần duy nhất).
  * **Spine 2D Pro (khuyến nghị đầu tư ngay cho mục tiêu xuất sắc):** **379 USD** (mua đứt 1 lần, không phí hàng tháng).
  * Âm thanh tự nhiên bản quyền (Epidemic Sound / Pond5 / gói Foley thiên nhiên): khoảng **80–150 USD**.

### 4.4. Kế Hoạch Sau Khi Ra Mắt (Tháng 4–6)
* Theo dõi tỷ lệ hoàn thành Màn 1 qua phản hồi thực tế từ phụ huynh (đánh giá Store & cộng đồng phụ huynh) — **không nhét SDK theo dõi trẻ em**.
* Sản xuất nối tiếp **Màn 2 (Vườn Cỡ Hạt Đậu)** → **Màn 3 (Đáy Biển San Hô)** → **Màn 4 (Vùng Tuyết Trắng)** (mỗi màn chỉ mất ~3–4 tuần vì toàn bộ nền tảng kỹ thuật đã sẵn sàng!) và bán theo gói **Mở khóa trọn bộ tất cả bản đồ (1 lần trả phí)**.
