# Quy Trình Sản Xuất Game Chuẩn Studio: **Kính Lúp Thám Hiểm**

> [!NOTE]
> **Bộ Hồ Sơ Dự Án Hoàn Chỉnh (3 Tài Liệu Gốc):**
> 1. **GDD & Kịch Bản 4 Bản Đồ:** [ke_hoach_game_kinh_lup_tham_hiem.md](file:///C:/Users/duong/.gemini/antigravity/brain/4cf303c5-38d6-49cd-8233-4c7f1a7c1639/ke_hoach_game_kinh_lup_tham_hiem.md)
> 2. **Art & UI Bible (Kèm 3 Concept Mẫu):** [dinh_huong_giao_dien_xuat_sac.md](file:///C:/Users/duong/.gemini/antigravity/brain/4cf303c5-38d6-49cd-8233-4c7f1a7c1639/dinh_huong_giao_dien_xuat_sac.md)
> 3. **Quy Trình Sản Xuất, TDD, Asset Spec & QA (Tài liệu này):** Quy chuẩn vận hành toàn bộ dự án theo mô hình công ty phát triển game chuyên nghiệp (*Stage-Gate + Agile Sprint*).

---

## 1. Quy Trình Stage-Gate 6 Giai Đoạn Chuẩn Studio

Trong công ty game chuyên nghiệp, dự án không bao giờ nhảy thẳng vào vẽ toàn bộ nội dung rồi mới ghép code. Mọi giai đoạn đều kết thúc bằng một **Cổng Phê Duyệt (Stage Gate — Go / No-Go)** để kiểm soát tuyệt đối **chất lượng giao diện xuất sắc** và tránh lãng phí ngân sách:

```mermaid
flowchart LR
    S0["Stage 0: Concept & Greenlight"] --> G0{"Gate 0: Duyệt Pitch & Ngân sách"}
    G0 --> S1["Stage 1: Pre-Production (GDD, Art Bible, TDD, Greybox)"]
    S1 --> G1{"Gate 1: Chốt Kiến trúc & UX 1 Ngón Tay"}
    G1 --> S2["Stage 2: Vertical Slice (1 Góc Rừng + 2 Thú Chuẩn 100%)"]
    S2 --> G2{"Gate 2: Art QA + Kid Playtest #1"}
    G2 --> S3["Stage 3: Production (Agile Sprint 2 Tuần)"]
    S3 --> G3{"Gate 3–4: Alpha & Beta Lock"}
    G3 --> S4["Stage 4: QA, Playtest #2 & Kids Store Audit"]
    S4 --> G5{"Gate 5: Gold Master"}
    G5 --> S5["Stage 5: Soft Launch -> Global Launch & DLC"]
```

### Tiêu Chí Vượt Cổng (Gate Criteria)

| Cổng | Đầu ra bắt buộc (Deliverables) | Điều kiện "GO" (Bắt buộc đạt mới đi tiếp) |
| :--- | :--- | :--- |
| **Gate 0 — Greenlight** | Pitch 1 trang, phân tích đối thủ (*Pok Pok, Sago Mini*), dự toán trần, khung luật Kids Store | Thống nhất mục tiêu MVP (Màn 1 — 6 loài vật) và ngân sách/nhân sự |
| **Gate 1 — Pre-Production** | GDD khóa bản 1.0, Art Bible (3 concept chuẩn), TDD, bản **Greybox Prototype** chạy trên iPhone & Android | Cơ chế soi Kính Lúp X-Quang + Rung Nóng/Lạnh chạy **60 FPS**, thao tác 1 ngón tay mượt không cấn |
| **Gate 2 — Vertical Slice** | **1 góc rừng hoàn chỉnh + 2 loài vật (*Thỏ Nâu, Ếch Cây*) + 1 trang Sổ Tay + Âm thanh + Shader** đạt 100% chất lượng thương mại | Vượt qua 5 bài **Art QA** + **Playtest #1** (3–5 bé 4–5 tuổi tự tìm ra thú trong < 15 giây mà không cần nhắc) + đo được đúng số giờ công/con vật |
| **Gate 3 — Alpha** | Đủ 100% tính năng (6 loài vật, Sổ Tay, Khu Trại Dàn Nhạc, Parental Gate, Save Offline) | Chơi trọn vẹn vòng lặp 15 phút không crash, không lỗi chặn luồng |
| **Gate 4 — Beta Lock** | Hoàn thiện toàn bộ Art Polish, Normal Map, Lighting, Foley Audio, tối ưu RAM/FPS | **0 lỗi nghiêm trọng (Blocker/Critical)**, ổn định 60 FPS trên máy tầm trung |
| **Gate 5 — Gold Master** | Bản build ký số `.ipa` & `.aab`, vượt qua **Playtest #2** (10 bé) & **Kids Compliance Audit** | Sẵn sàng nộp Apple App Review & Google Play Production |

---

## 2. Cơ Cấu Đội Ngũ & Ma Trận Trách Nhiệm (RACI)

*(R = Thực hiện chính, A = Duyệt cuối, C = Tham vấn, I = Nhận thông tin)*

| Hạng mục công việc | Producer / Product Owner *(Anh)* | Lead Illustrator / Art Dir | Spine Animator / Tech Art | Unity 2D Developer | Sound & QA |
| :--- | :---: | :---: | :---: | :---: | :---: |
| Chốt kịch bản, ngân sách & Gate | **A** | C | C | C | I |
| Art Bible, vẽ nền & 6 loài vật tách lớp | A | **R** | C | I | I |
| Rig Spine, Physics, Normal Map & Light2D | I | A *(Art QA)* | **R** | C | I |
| Shader Kính Lúp, Core Gameplay, Haptics, IAP | I | C | C | **R** | C |
| Âm thanh Foley & Dàn nhạc Khu Trại | A | I | I | C | **R** |
| Playtest bé 4–5 tuổi & Store Compliance | **A** | C | I | R *(Fix)* | **R** *(Test)* |

> [!TIP]
> **Mô Hình Vận Hành Tối Ưu Cho Cá Nhân (Chốt theo thực tế của Anh — Vẫn giữ chuẩn Studio):**
> * **Anh (Solo Producer + Kỹ thuật có AI hỗ trợ):** Giữ toàn quyền duyệt chất lượng ở mọi Gate, điều phối Sprint, tự phát triển/kiểm soát mã nguồn **Unity 6 (C#, Shader, Haptics, Parental Gate, Save, IAP)** cùng AI trợ lý (hoặc chỉ thuê thêm Dev theo giờ khi cần ghép Native Bridge iOS/Android).
> * **Dồn ngân sách vào đúng 1 điểm quyết định "Giao diện Xuất Sắc":** Thuê **1 Senior 2D Illustrator freelance theo gói chốt đầu ra (Milestone-based)** — bắt đầu bằng gói nhỏ **Gate 2 Vertical Slice (1 góc rừng + 2 loài vật)** trước khi giải ngân làm nốt 4 loài còn lại.
> * **Tối ưu chi phí Diễn hoạt cho Cá nhân:**
>   * *Phương án 1 (Tối ưu nhất về chất lượng):* Thuê Freelance Animator làm trên **Spine 2D Pro** (chủ sở hữu game cần có bản quyền Spine hợp lệ khi phân phối thương mại Spine Runtime).
>   * *Phương án 2 (0 USD bản quyền phần mềm):* Dùng **Unity 2D Animation + PSD Importer + Physics Bone script nhẹ** ngay trong Unity — đạt ~85–90% độ mượt của Spine ở Màn 1, tiết kiệm 379 USD cho tới khi game có doanh thu.
> * **Lưu ý Build iOS từ máy Windows:** Cần dùng **Unity Build Automation**, **Codemagic / MacinCloud** (thuê theo tháng lúc đóng gói), hoặc 1 chiếc Mac mini để ký số & nộp bản `.ipa` lên App Store Connect.

---

## 3. Technical Design Document (TDD) — Kiến Trúc Unity 6 Chuẩn Studio

### 3.1. Cấu Trúc Thư Mục Dự Án (`Assets/_Project`)
Tách biệt tuyệt đối tài nguyên dự án với plugin bên ngoài và dùng **Assembly Definitions (`.asmdef`)** để tăng tốc biên dịch & tránh code rối:

```text
Assets/
├── _Project/
│   ├── Art/
│   │   ├── Biomes/M1_Forest/{Layers, Props, VFX}/
│   │   ├── Animals/{Rabbit, Squirrel, Frog, Chameleon, Hedgehog, Owl}/{RawPSB, SpineExport, NormalMaps}/
│   │   └── UI/{Icons, Book, Map, Materials}/
│   ├── Audio/{Ambience, Foley, AnimalVoices, CampStems}/
│   ├── Data/ScriptableObjects/{Biomes, Animals, HapticsProfiles}/
│   ├── Prefabs/{Core, Animals, Interactions, UI}/
│   ├── Scenes/{00_Boot, 01_WorldMap, 02_Biome_Forest, 03_FieldGuide, 04_Camp}/
│   ├── Scripts/
│   │   ├── Core/          (GameState, OfflineSave, SceneTransition, SafeArea)
│   │   ├── Input/         (SingleFingerLock, PalmRejection, OffsetLens, MagneticSnap)
│   │   ├── Gameplay/      (AnimalStateMachine, MiniInteractionBase, ButterflyHint)
│   │   ├── Visuals/       (EyeTracker2D, ParallaxRig, LensShaderController, DayNightCycle)
│   │   ├── Platform/      (HapticsBridge, ParentalGate, StoreIAPController)
│   │   └── Audio/         (FoleyManager, SyncedCampMusic)
│   └── Shaders/           (SG_XRayLens.shadergraph, SG_WaterRipple.shadergraph, SG_GodRays.shadergraph)
├── Plugins/
│   ├── iOS/               (CoreHapticsBridge.mm / .swift)
│   └── Android/           (AndroidHapticsBridge.kt)
└── ThirdParty/            (Spine Runtime, DOTween, Unity IAP — KHÔNG cài Ads/Tracking SDK)
```

### 3.2. Kiến Trúc Data-Driven (`ScriptableObject`)
Để mở rộng từ **Màn 1 (6 thú)** sang **Màn 2–4 (24 thú)** mà không phải sửa code lõi, mọi thực thể được định nghĩa bằng dữ liệu cấu hình:
* `BiomeDefinitionSO`: ID bản đồ, Scene Addressable key, danh sách 6 `AnimalDefinitionSO`, Ambience Clip, BPM & Key của Khu Trại, bảng màu chuyển ngày–đêm.
* `AnimalDefinitionSO`: ID loài vật, Prefab Spine Rig, bán kính vùng phát hiện (Discovery Radius), bán kính rung Haptics, kiểu mini-tương tác (`DragItem`, `RubClean`, `SwipeClear`, `TapKnock`, `ColorPick`), bộ Sound Clip (manh mối, ú òa, chạm đầu/bụng, nhạc cụ Khu Trại).

### 3.3. Máy Trạng Thái Chuẩn (Core State Machines)

```mermaid
stateDiagram-v2
    [*] --> Hidden: "Khởi tạo màn chơi"
    Hidden --> Hinting: "Bé chưa tìm thấy sau 5 giây (Bướm gợi ý)"
    Hinting --> RevealedByLens: "Kính lúp soi trúng vùng phát hiện"
    Hidden --> RevealedByLens: "Kính lúp soi trúng vùng phát hiện"
    RevealedByLens --> MiniInteraction: "Kính lúp giữ ổn định 0.4s -> Zoom nhẹ & mở tương tác"
    MiniInteraction --> PeekabooCelebrate: "Bé hoàn thành 1 động tác bản năng"
    PeekabooCelebrate --> CollectedIdle: "Bay huy hiệu vào Sổ Tay & lưu JSON cục bộ"
    CollectedIdle --> CollectedIdle: "Bé chạm lại -> Phản ứng vui nhộn lặp lại"
```

### 3.4. Ngân Sách Hiệu Năng & Bộ Nhớ Cứng (Performance Budgets)

| Chỉ số kỹ thuật | Ngưỡng bắt buộc đạt | Công cụ đo kiểm |
| :--- | :--- | :--- |
| **Tốc độ khung hình (FPS)** | Ổn định **60 FPS** (không tụt < 55 FPS khi bật kính lúp + particle) | Unity Profiler + Xcode Instruments / Android GPU Inspector |
| **Draw Calls / Batches** | **≤ 60 batches** trên mỗi khung hình (gom Sprite Atlas & Spine Atlas) | Unity Frame Debugger |
| **Bộ nhớ RAM** | **< 350 MB** trên Android RAM 4 GB; **< 450 MB** trên iPad Retina | Unity Memory Profiler (kiểm tra rò rỉ sau 50 lần chuyển cảnh) |
| **Thời gian mở app (Cold Start)** | **< 3,0 giây** vào thẳng Bản Đồ | Đo trên máy thật (iPhone 11 / Samsung dòng A) |
| **Dung lượng cài đặt ban đầu** | **< 150 MB** (dùng **ASTC 6x6** cho nền, **ASTC 4x4** cho nhân vật cận cảnh) | App Store Connect / Play Console APK Analyzer |

### 3.5. Quản Lý Mã Nguồn & CI/CD
* **Git Flow gọn:** `main` (bản đã phát hành Store) ← `release/vX.Y` (đóng băng test QA) ← `develop` (tích hợp Sprint) ← `feature/*` & `art/*`.
* **Git LFS bắt buộc** cho toàn bộ file nhị phân (`.psb`, `.png`, `.spine`, `.wav`, `.ogg`) để kho mã nguồn luôn nhẹ và không xung đột.
* **Build tự động cuối mỗi Sprint:** Thiết lập **Unity Build Automation** (hoặc GitHub Actions + Fastlane) xuất bản dựng thử đẩy thẳng lên **TestFlight (iOS)** và **Google Play Internal Testing (Android)** vào chiều Thứ 6 mỗi 2 tuần.

---

## 4. Asset Production Pipeline & Quy Chuẩn Bàn Giao File

Đây là quy chuẩn bắt buộc để họa sĩ 2D, Spine Animator và lập trình viên Unity làm việc ăn khớp **không bao giờ phải vẽ lại hay lệch tỷ lệ**:

```mermaid
flowchart LR
    A["1. Sketch & Pose"] --> B["2. Color & Lighting Key"]
    B --> C["3. Paint High-Res & Tách 18–25 Layer (.psb)"]
    C --> D["4. Art Director QA (Khớp nối, Nét cọ, Màu)"]
    D --> E["5. Rig Spine 2D Pro + Physics + 7 Clip"]
    E --> F["6. Tạo Normal Map (Laigter) & Export Atlas"]
    F --> G["7. Unity Prefab + Light2D + EyeTracking + Sign-off"]
```

### 4.1. Quy Chuẩn Đặt Tên File (Naming Convention)
* Tuyệt đối chữ thường, không dấu, dùng dấu gạch dưới `_`:
  * Con vật: `m1_rabbit_rig.spine`, `m1_rabbit_atlas.png`, `m1_rabbit_normal.png`
  * Bối cảnh 5 tầng Parallax: `m1_forest_bg01_sky.png`, `m1_forest_bg02_far_trees.png`, `m1_forest_mg03_hill_surface.png`, `m1_forest_mg03_hill_xray.png`, `m1_forest_fg05_ferns.png`
  * UI vật liệu: `ui_btn_back_wood.png`, `ui_badge_m1_rabbit_lit.png`, `ui_lens_frame_brass.png`

### 4.2. Quy Cách Bàn Giao File Mỹ Thuật & Diễn Hoạt
* **Chuẩn ảnh nguồn (Illustrator):**
  * Hệ màu **sRGB**, 8-bit/channel, `Pixels Per Unit (PPU) = 100`.
  * Nhân vật vẽ ở khung `1536×1536` đến `2048×2048 px` (sắc nét cả khi phóng 1:1 trên iPad Pro 12.9 inch).
  * Mọi khớp tay, chân, tai, cổ phải **vẽ lấn thừa tối thiểu 15%** phần giao nhau để khi xoay xương không bị hở khe.
  * Tách riêng 3 lớp mắt cho Eye Tracking: `eye_sclera` (tròng trắng), `eye_pupil` (đồng tử + đốm sáng catchlight), `eye_lid` (mí trên/dưới).
* **Chuẩn bộ Animation (Spine 2D Pro):** Mỗi con vật bắt buộc có tối thiểu **7 clip hoạt ảnh chuẩn tên** để lập trình viên gọi chung qua 1 State Machine duy nhất:
  1. `01_hidden_breathe` *(loop — thở nhẹ trong hang/bụi lá)*
  2. `02_peek_curious` *(khi kính lúp vừa soi trúng — giật mình nhẹ, chớp mắt tò mò)*
  3. `03_interact_react` *(phản ứng khi bé kéo đồ ăn / chà bùn / gạt lá)*
  4. `04_peekaboo_joy` *(khoảnh khắc "Ú ÒA!" vỡ òa vui vẻ, 1.5–2 giây)*
  5. `05_idle_happy` *(loop — đứng chơi vui vẻ ở Sổ Tay & Khu Trại)*
  6. `06_touch_head` *(phản ứng khi bé chạm đầu/tai trong Sổ Tay)*
  7. `07_touch_belly` *(phản ứng khi bé cù bụng/đuôi trong Sổ Tay)*
  * **Physics Constraints bắt buộc:** Gắn thông số vật lý mềm cho tai, đuôi, râu, chỏm lông, lá đeo trên người.

---

## 5. Audio Design Document (ADD) — Chuẩn An Toàn Tai Trẻ Em

* **An toàn thính giác cho trẻ 4–5 tuổi:**
  * Mức âm lượng tổng chuẩn **-18 LUFS (Integrated)**, đỉnh giới hạn **True Peak ≤ -2,0 dBTP** (chống tiếng nổ đột ngột làm trẻ giật mình).
  * Áp dụng lọc mềm dải cao (*gentle low-pass/shelf* trên 10–12 kHz) để không có âm chói gắt trên loa điện thoại/iPad.
* **Kiến trúc Dàn Nhạc Khu Trại (Interactive Synced Stems):**
  * Tất cả 6 loài vật của Màn 1 thu âm trên **cùng 1 điệu tính (C Major — vui tươi, ấm áp)**, **cùng tốc độ (92 BPM)**, **cùng độ dài vòng lặp (8 nhịp = ~20,87 giây)**.
  * Hệ thống chạy đồng bộ 6 track âm thanh song song, khi bé chạm bật/tắt bất kỳ con vật nào chỉ thực hiện `fade-in / fade-out` mượt 0,25 giây ở ranh giới phách → **bé bật kiểu gì cũng ra bản nhạc hài hòa chuẩn nhạc sĩ**.
* **Định dạng file:** WAV 48 kHz / 16-bit gốc trong Git LFS; trong Unity nén **Vorbis (Quality 70%)** cho nhạc nền/stems dài và **ADPCM** cho hiệu ứng Foley ngắn (độ trễ phát = 0 ms).

---

## 6. Lịch Trình Sprint Chi Tiết (Sprint 0 → Sprint 7 — 14 Tuần)

Mỗi Sprint dài **2 tuần**, gồm: *Sprint Planning (Thứ 2 đầu Sprint) → Daily Standup 10 phút → Art/Code Review → Build TestFlight/Android Demo (Thứ 6 cuối Sprint)*.

| Sprint | Thời gian | Giai đoạn | Đầu việc cốt lõi (Engineering + Art + Audio + QA) | Mốc kiểm duyệt |
| :--- | :--- | :--- | :--- | :--- |
| **Sprint 0** | Tuần 1–2 | Pre-Production | Khởi tạo Unity 6 URP + Git LFS + CI/CD; dựng **Greybox Kính Lúp X-Quang + Offset + Palm Rejection + Haptics**; hoàn tất Color Key Màn 1 & tuyển/chốt tay nghề họa sĩ qua bài test Thỏ Nâu | **Gate 1** |
| **Sprint 1** | Tuần 3–4 | Vertical Slice | Vẽ tách lớp 100% **Thỏ Nâu + Ếch Cây** + góc rừng mẫu 5 tầng Parallax; viết hoàn chỉnh Shader Kính Lúp khúc xạ + `Light2D` Normal Map | Review Art giữa kỳ |
| **Sprint 2** | Tuần 5–6 | Vertical Slice | Rig Spine 2D Pro + Physics + Eye Tracking cho Thỏ & Ếch; làm xong 2 mini-tương tác + 1 trang Sổ Tay + Foley mẫu; tổ chức **Kid Playtest #1 (3–5 bé)** | **Gate 2 (Go/No-Go)** |
| **Sprint 3** | Tuần 7–8 | Production | Hoàn thiện toàn bộ nền Màn 1 (mở rộng khung 21:9 ↔ 4:3); vẽ, rig & tích hợp **Sóc Đỏ + Tắc Kè Hoa**; code hệ thống Bướm gợi ý không lời | Build nội bộ #3 |
| **Sprint 4** | Tuần 9–10 | Production | Vẽ, rig & tích hợp **Nhím Gai + Cú Mèo Trắng** + hiệu ứng chuyển Ngày → Hoàng hôn → Đêm sao; hoàn thiện **Bản Đồ 4 Vùng Đất** & **Khu Trại Dàn Nhạc** | **Gate 3 (Alpha)** |
| **Sprint 5** | Tuần 11–12 | Polish & Closed Test | Thu/ghép trọn bộ Foley + 6 Stem nhạc Khu Trại đồng bộ BPM; cân chỉnh chuyển cảnh mượt (*cloud zoom, page flip*), tối ưu ASTC/RAM 60 FPS; **Mở Google Play Closed Testing ngay đầu Tuần 11 (mời 15–18 tester Android để luôn dư ngưỡng ≥ 12 người dùng thật đủ 14 ngày liên tục)** | **Gate 4 (Beta Lock)** |
| **Sprint 6** | Tuần 13 | QA & Playtest #2 | **Kid Playtest #2 (10 bé 4–5 tuổi)**; sửa toàn bộ lỗi UX/hitbox; hoàn thiện **Parental Gate**, khung IAP StoreKit 2 / Play Billing, Privacy Policy web; **chốt đủ 14 ngày Closed Testing & nộp đơn mở quyền Production Google Play** | Kids Compliance Audit |
| **Sprint 7** | Tuần 14 | Release | Chụp bộ ảnh Store + quay **Video Preview 30s**; dịch metadata 10 ngôn ngữ (lợi thế Zero-Text); build ký số iOS (qua macOS/Cloud) & Android; nộp **App Store Kids Category** & **Google Play Families / Teacher Approved** | **Gate 5 (Launch!)** |

---

## 7. Kế Hoạch QA, Kid Playtest & Chứng Nhận Lên Store

### 7.1. Ma Trận Thiết Bị Kiểm Thử Tối Thiểu
* **iOS:** 1 iPhone màn nhỏ/cũ (*iPhone SE hoặc iPhone 11*), 1 iPhone màn rộng (*iPhone 15/16 Pro* — test Dynamic Island & CoreHaptics chuẩn nhất), 1 **iPad** (test tỷ lệ 4:3 và độ nét Retina 1:1).
* **Android:** 1 máy tầm trung/giá rẻ RAM 3–4 GB (test FPS & nhiệt độ), 1 máy màn dài 20:9, 1 máy tính bảng Android (nếu hỗ trợ).

### 7.2. Rubric Quan Sát Playtest Với Bé 4–5 Tuổi (Không Hỏi — Chỉ Quan Sát!)
Khi đưa máy cho bé chơi thử, người lớn **tuyệt đối không chỉ tay hay giải thích**, chỉ ghi nhận 6 chỉ số:
1. **Thời gian chạm đúng đầu tiên:** Bé có tự cầm/rê được kính lúp trong **< 10 giây** không?
2. **Tỷ lệ hụt thao tác kéo:** Nếu bé kéo cà rốt/hạt dẻ bị rớt quá 2 lần → tăng vùng hitbox & lực hút *Magnetic Snap* ngay.
3. **Lỗi tì tay:** Bàn tay cầm máy của bé có làm kẹt kính lúp không?
4. **Khoảnh khắc "Ồ! / Cười":** Bé có bật cười hoặc nhìn bố mẹ khoe khi con vật "Ú ÒA!" và liếc mắt theo tay không?
5. **Điểm đứng hình:** Bé có bị khựng không biết làm gì tiếp quá 8 giây ở con vật nào không?
6. **Chống bấm nhầm thoát/mua:** Bé có vô tình mở được màn Cài đặt/Mua gói không? (Bắt buộc = **0%**).

### 7.3. Checklist Chứng Nhận Phát Hành Store (Bắt Buộc Kiểm Trước Khi Submit)
* [ ] **Apple App Store (Guideline 1.3 Kids Category ≤ 5 tuổi):**
  * Khai báo **Data Not Collected** trên App Privacy Label, file `PrivacyInfo.xcprivacy` sạch bóng tracking API.
  * Kiểm tra 100% nút ngoài gameplay (Privacy Policy, Support, Restore Purchase, Mua gói) đều nằm sau **Parental Gate** giải toán/nhập năm sinh.
  * Chạy ổn định chế độ Offline 100% (bật Chế độ Máy Bay chơi trọn vẹn Màn 1).
* [ ] **Google Play (Families Policy & Teacher Approved):**
  * Khai báo Target Audience `5 and under`, không tích hợp bất kỳ SDK quảng cáo/analytics chưa nằm trong danh sách Families Self-Certified.
  * **⚠️ Bắt buộc với Tài khoản Cá nhân Google Play (đã khóa vào Tuần 11–13):** Chạy **Closed Testing tối thiểu 12 tester sử dụng thực tế trong 14 ngày liên tục** mới được nộp đơn mở quyền Production. *Mẹo thực chiến:* luôn mời **15–18 người** (bạn bè/phụ huynh có máy Android) cài và mở app đều đặn để nếu 2–3 người gỡ máy giữa chừng cũng **không bị tụt dưới 12 làm đếm lại từ ngày 1**.
  * Lưu ý xác minh danh tính tài khoản cá nhân trên cả Apple & Google (chuẩn bị CCCD/Hộ chiếu + thẻ Visa/Mastercard thanh toán quốc tế mang tên anh ngay từ Sprint 0 để tránh chờ duyệt tài khoản làm kẹt lịch).
  * Nộp đăng ký xét duyệt nhãn **Teacher Approved** trong Play Console ngay khi lên sóng.
* [ ] **Lợi Thế Ra Mắt Toàn Cầu (Zero-Text Advantage):**
  * Vì trong màn chơi **0% chữ viết**, chỉ cần dịch bộ **Tên App + Mô tả Store + Màn Parental Gate (~150 từ)** sang **10 ngôn ngữ** (*Anh, Việt, Nhật, Hàn, Đức, Pháp, Tây Ban Nha, Bồ Đào Nha, Trung Phồn thể, Ý*) là có thể phát hành đồng thời toàn cầu với chi phí dịch thuật gần như bằng 0!
