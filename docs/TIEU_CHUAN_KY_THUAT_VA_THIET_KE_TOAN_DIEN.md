# TIÊU CHUẨN KỸ THUẬT & THIẾT KẾ TOÀN DIỆN — KÍNH LÚP THÁM HIỂM (*PEEKABOO EXPLORER*)

> **Phiên bản tiêu chuẩn:** v5.0 (Full 3 Chương / 12 Thế Giới / 72 Loài Vật / 8 Ngôn Ngữ + Đồ họa 2K QHD & HiDPI 2× + Cảm ứng Cầm Cán Kính Lúp Di Động + Hệ thống Điểm Trốn Động & Kiểm Thử Chống Che Khuất Tự Động)  
> **Mục đích tài liệu:** Đây là **Bản thiết kế gốc (Master Blueprint & Specification)**. Bất kỳ kỹ sư phần mềm, họa sĩ 2D, nhà thiết kế âm thanh hoặc AI Agent nào chỉ cần bám sát tài liệu này đều có thể **tái tạo lại trò chơi y hệt 100%** hoặc **mở rộng thêm chương mới** mà không cần đoán mò kiến trúc hay quy chuẩn.

---

## 1. Tầm Nhìn Sản Phẩm & Nguyên Tắc Đạo Đức (Product DNA)

### 1.1. Định vị cốt lõi
- **Tên sản phẩm:** **Kính Lúp Thám Hiểm** (*Peekaboo Explorer*)
- **Thể loại:** Trò chơi tương tác khám phá thiên nhiên 2D tả thực sống động kết hợp học từ vựng đa ngôn ngữ.
- **Đối tượng mục tiêu:** Trẻ em **4–5 tuổi** (chưa biết đọc chữ hoặc mới bắt đầu làm quen chữ cái).
- **Cốt lõi trải nghiệm (*Core Loop*):**
  1. Bé chọn 1 hòn đảo trên **Bản Đồ Thế Giới** vẽ tay.
  2. Bé di chuyển **Kính Lúp X-Quang** bằng 1 ngón tay (hoặc chuột) để nhìn xuyên lòng đất, hốc cây, thảm lá, mặt nước, tán hoa.
  3. Tim kính lúp đập rộn ràng ("Nóng – Lạnh") + tiếng rung nhẹ khi lại gần sinh vật ẩn náu.
  4. Bé thực hiện **1 cử chỉ tự nhiên** (kéo đồ ăn, gõ nhẹ, gạt lá, lau bùn, chạm nụ hoa, kéo mặt trời) để giải cứu bạn thú.
  5. Bạn thú nhảy vui ra bãi cỏ trại → **Thẻ tên Đa Ngôn Ngữ (1–3 ngôn ngữ)** bật lên và tự động phát âm bằng **giọng đọc neural dễ thương** → Mảnh ánh sao bay vào Đèn Lồng Sao.
  6. Tìm đủ 6 loài vật → **Màn Hoàng Hôn → Đêm Sao Lung Linh** & **Dàn Nhạc Lửa Trại 92 BPM** nơi bé chạm vào từng bạn thú để bật/tắt từng bè nhạc!
  7. Bé mở **Sổ Tay Sinh Vật Sống Động** để ngắm cận cảnh 1:1, nghe phát âm lại từng ngôn ngữ và gắn 3 Sticker thiên nhiên (vương miện hoa cúc, mũ lá sồi, dâu tây rừng).

### 1.2. Cam kết An toàn Trẻ em & Pháp lý (Bắt buộc 100%)
Tuân thủ nghiêm ngặt **COPPA (Mỹ)** và **Apple App Store Kids Category (Guideline 1.3)**:
- **0% quảng cáo** (không SDK quảng cáo bên thứ 3).
- **0% thu thập dữ liệu cá nhân & 0% tracking/analytics** (không cookie, không Google Analytics, không Firebase Analytics).
- **Không liên kết ra ngoài (External Link)** hoặc nút mua hàng (IAP) ở khu vực của bé — mọi cài đặt, reset, liên kết Chính sách Quyền riêng tư (`privacy.html`) và IAP tương lai đều phải nằm sau **Cổng Phụ Huynh (Adult Parental Gate)** có phép tính ngẫu nhiên của người lớn (`a + b = ?` với `a ∈ [12..27]`, `b ∈ [11..24]`).
- **100% lưu trữ cục bộ Offline** (`localStorage` trên Web/PWA, đồng bộ `@capacitor/preferences` trên iOS/Android).

---

## 2. 7 Quy Tắc UX Bắt Buộc Cho Trẻ 4–5 Tuổi (Kid-Proof UX Rules)

Mọi tính năng mới hay màn chơi mới **bắt buộc** giữ nguyên 7 quy tắc kỹ thuật sau:

| # | Quy tắc | Thông số kỹ thuật chính xác | Mục đích |
| :-: | :--- | :--- | :--- |
| 1 | **Không chữ trong Gameplay** | 0 nút chữ, 0 hộp thoại hướng dẫn ở màn chơi; chỉ có chữ trên **Thẻ Tên Động Vật Đa Ngôn Ngữ** và trong **Cổng Phụ Huynh**. | Trẻ 4–5 tuổi tự chơi độc lập 100% không cần người lớn đọc hộ. |
| 2 | **Kính Lúp Cầm Cán Thông Minh (Adaptive Handle-Hold Lens)** | Trên cảm ứng (`touch`/`pen`), `computeAdaptiveTouchLensPos()` tính độ lệch theo **pixel vật lý thật** (`~102 CSS px ≈ 1.7 cm`) để ngón tay cầm đúng cán gỗ phía dưới, cán tự xoay hướng về ngón tay, mở rộng kính `+14%` & `hitArea +35%` trên màn nhỏ, tự trượt sang ngang ở dải mép đáy (`y > 640`), và **khóa mềm kính** khi chạm vào đồ ăn. Chuột desktop: offset = `0`. | Ngón tay không bao giờ che con vật trên cả điện thoại nhỏ lẫn iPad; thao tác gắp mồi/lau bùn/gạt lá mượt tự nhiên. |
| 3 | **Chống Chạm Lòng Bàn Tay (Palm Rejection)** | Bỏ qua `PointerEvent` cảm ứng có `e.width > 85 || e.height > 85`; khóa duy nhất 1 `activePointerId` đang chạm. | Bé tì cổ tay hoặc 2 tay lên màn hình iPad không làm loạn kính lúp. |
| 4 | **Hút Nam Châm Rộng (Magnetic Snap)** | Bán kính hút `125–165` world px (xem `isWithinMagneticSnap` trong `src/input/UnifiedInput.ts`). | Phù hợp vận động tinh còn vụng về của trẻ 4–5 tuổi. |
| 5 | **Hỗ Trợ Chạm 1 Lần (Tap-Assist Fallback)** | Mọi tương tác kéo/gạt/lau đều hỗ trợ **chạm 1 phát ăn ngay** (`moved < 28` world px khi thả tay). | Trẻ nhỏ chưa quen kéo-thả (drag) vẫn giải cứu thành công 100%, không bị kẹt màn. |
| 6 | **Không Trạng Thái Thua (Zero Fail States)** | Không đồng hồ đếm ngược, không chữ X đỏ, không tiếng "bíp" báo sai; mọi cú chạm đều tạo phản hồi vui tươi nhẹ nhàng. | Tạo môi trường khám phá an toàn, nuôi dưỡng trí tò mò. |
| 7 | **Gợi Ý Bướm Vàng Không Chữ** | Nếu bé không tìm được con vật mới sau **`5.0 giây`** (`idleSinceDiscovery >= 5.0`), chú **Bướm Vàng Phát Sáng (`ButterflyHint`)** tự bay đến đậu rung cánh trên manh mối tiếp theo. | Hướng dẫn tự nhiên mà không dùng mũi tên hay văn bản. |

**Khóa màn hình ngang cho điện thoại dọc:** Khi chiều rộng `< 768px` và xoay dọc (`@media (orientation: portrait) and (max-width: 767px)`), hiển thị `#landscape-guard` với duy nhất biểu tượng chiếc điện thoại xoay ngang nhẹ nhàng (0 chữ).

---

## 3. Tiêu Chuẩn Mỹ Thuật, Đồ Họa & Giao Diện (Art & UI Bible)

### 3.1. Phong cách & Tông màu chuẩn
- **Định hướng mỹ thuật:** *Beatrix Potter × Studio Ghibli* (vẽ tay màu nước/gouache tả thực ấm áp, ánh sáng thiên nhiên trong trẻo, giàu chiều sâu ánh sáng — **tuyệt đối không dùng hình phẳng vector thô hay màu neon gắt**).
- **Bảng màu nền tảng UI:**
  - Nền khung tối (letterbox): `#1B2F19` (Xanh rêu rừng sâu)
  - Gỗ chạm khắc (HUD / Nút): `#CF975D → #966131 → #5D3819`, viền `#3F230D`
  - Đồng thau cổ (Kính lúp / Khóa): `#FAE09B → #C7923F → #8B5E22`
  - Giấy da cổ (Sổ tay / Bảng cài đặt): `#FBF4E3 → #EFE2C4`, chữ nâu trầm `#452810`
  - Hào quang ánh sao: `#FFE48C` / `#FFF4BD`

### 3.2. Hệ tọa độ & Khung hình 16:9 chuẩn hóa
- **Khung logic cố định:** `WORLD_WIDTH = 1600`, `WORLD_HEIGHT = 900`.
- **Tự co giãn mọi thiết bị:** `stageScale = Math.min(vw / 1600, vh / 900)`, căn giữa theo `(stageOffsetX, stageOffsetY)`.
- **Cắt gọn khung hình (Viewport Clip Mask):** `worldRoot.mask` là hình chữ nhật `(0, 0, 1600, 900)` để hiệu ứng parallax, tia nắng chéo và mây trôi **không bao giờ lem ra viền đen/xanh** trên màn hình iPad 4:3 hoặc màn hình vuông.
- **Độ phân giải WebGL & HiDPI:** `resolution = Math.min(window.devicePixelRatio || 1, 3)`, `antialias: true`, `preference: 'webgl'`; mọi texture Canvas2D (`PainterlyTextures`, `LivingFieldGuide`) vẽ supersampling **`2× HiDPI`** (`CanvasSource` `resolution: 2`, `autoGenerateMipmaps: true`); toàn bộ PixiJS `Text` dùng `resolution = Math.max(2, dpr)`.

### 3.3. Cấu trúc 7 Lớp Cảnh (7-Layer Depth Stack chống che khuất 100% trong `ParallaxBiome`)
Thứ tự xếp chồng từ dưới lên trên:
1. `skyLayer`: Tranh nền WebP 2K QHD vẽ tay (parallax nhẹ theo con trỏ `±18px X / ±10px Y`) + 4 tia nắng chéo cộng sáng (`godRays`, `blendMode: 'add'`).
2. `midSurfaceLayer`: Đèn Lồng Sao (`StarlightLantern`), gợn sóng mặt nước (`waterShimmer`), hoa nở dần khi tìm thấy thú (`bloomFlowers`), dấu chân manh mối & `surfaceClue` sinh thái đa dạng (`paw_tracks`, `sparkles`, `rustle_leaves`, `ripples`, `firefly_dots`, `eyes`).
3. `xrayWorldLayer`: **Gắn `mask = lens.maskGraphic` (`LENS_RADIUS = 126`, tự mở `+14%` trên điện thoại nhỏ)**. Chứa bộ hang X-Ray vẽ tay đúng chất liệu từng thế giới (`burrow`, `oak_hollow`, `sandstone_cave`, `ice_cave`, `coral_grotto`, `moss_den`, `stone_cave`, `cloud_cushion`, `star_cloud_nest`, `water`, `canopy_glow`), toàn bộ nhân vật ẩn náu (`LivingAnimalRig`), và quầng đèn pin ấm áp (`xrayTorchLight`).
4. `rescuedCampLayer`: Các bạn thú sau khi được giải cứu tụ họp tại vùng sinh thái riêng (không đè đồ ăn), tự tạm tắt `interactiveChildren` khi đang kéo đồ vật.
5. `interactivePropsLayer` *(Bắt buộc nằm TRÊN `rescuedCampLayer`)*: Toàn bộ thức ăn, lá phủ, tấm che địa hình (`lotus`, `clover_pad`, `clam_pad`, `ice_floe`, `cloud_pad`, `sandstone_slab`, `reeds_tuft`, `moss_stone`, `snow_drift`), nụ hoa, Mặt Trời và hiệu ứng hạt FX — **bảo đảm 100% không bao giờ bị con vật đã cứu che khuất hoặc cướp cảm ứng**.
6. `atmosphereLayer`: Phủ màu hoàng hôn (`sunsetOverlay`, `blendMode: 'multiply'`), phủ màn đêm (`nightOverlay`), 48 ngôi sao lấp lánh (`starField`).
7. `foregroundLayer`: Hạt phấn hoa bay nắng (ban ngày) & Đom đóm phát sáng (ban đêm).

Phía trên `ParallaxBiome` trong `activeBiomeRoot`:
- `ButterflyHint` → `XRayLensController` (vành đồng thau + cán gỗ xoay theo tay cảm ứng + vòng nhịp tim Nóng-Lạnh) → `DiegeticHUD` (có nút Toàn màn hình & nút Chơi lại xáo trộn điểm trốn khi xong màn) → `NamePronunciationBanner` → `StoryIntroOverlay`.

### 3.4. Quy chuẩn Tài nguyên Ảnh 2K QHD & Pipeline Tách Nền (Zero Holes, Zero Halo)
- **Định dạng bắt buộc:** `.webp` (`quality = 92`, `method = 6`, hỗ trợ mipmap mượt trên Web, iOS 14+, Android 8+).
- **Kích thước chuẩn màn hình lớn (Full HD / 2K / 4K / iPad Pro):**
  - Bản đồ Thế Giới (`world_map_bg.webp`, `world_map_ch2.webp`, `world_map_ch3.webp`): **`2560 × 1440` (2K QHD)**.
  - Ảnh nền từng Màn (`<biome>_bg.webp`): **`2560 × 1440` (2K QHD)** xử lý nâng nét kênh sáng Luminance Y-channel tránh viền giả.
  - Mỗi nhân vật (`animals/<id>.webp`): Chiều dài tối đa **`800px`**, nền trong suốt Alpha (`LivingAnimalRig` tự chuẩn hóa tỷ lệ về mốc logic `512px` để giữ đúng kích thước sinh học nhưng nét gấp `2.44×`).
- **Quy trình tách nền Outer-Connected BFS Flood-Fill + Contrast Chroma (bắt buộc):**
  1. Chỉ xóa các điểm nền **liên thông 4 hướng từ 4 cạnh ngoài ảnh** có tường chặn gradient nét vẽ (`grad_wall`), **bảo toàn 100% lõi bên trong** (không bao giờ ăn thủng lông trắng của Gấu Bắc Cực, Hải Cẩu, Cánh Cụt, Gấu Trúc, Cừu).
  2. Với loài lông trắng/sáng đậm đặc, vẽ ảnh gốc trên **nền màu tương phản phẳng (`#6FA8BE`)** để đường cắt lông mịn tuyệt đối, khử màu ám viền (color decontamination) và kiểm duyệt bằng contact sheet trên nền tối.

### 3.5. Giao diện Diegetic (< 5% diện tích màn hình) & Điểm Trốn Động Sáng Tạo
- **Góc trên-trái:** Nút La Bàn gỗ (`66, 68`) + Sổ Tay Da Khâu Tay (`152, 68`).
- **Giữa-trên:** 6 Huy Hiệu Gỗ tròn (`y = 64`, cách nhau `78px`) hiển thị ảnh thu nhỏ thật của 6 loài vật màn hiện tại.
- **Góc trên-phải:** Nút **Chơi lại / Đổi chỗ trốn (`replay`)** hiện ra khi tìm đủ 6 bạn thú + Nút **Toàn màn hình (`fullscreen`)** cho di động + Ổ Khóa đồng thau (`1538, 62`) mở Cổng Phụ Huynh.
- **Góc dưới-phải:** Nút Máy Ảnh gỗ (`1492, 798`), xuất hiện 5.5 giây sau mỗi lần cứu thú.
- **Điểm trốn động (`hideVariants` + `variantSeed`):** Mỗi màn có bố cục sinh học riêng biệt và `2–3` điểm trốn hợp lý tự nhiên cho từng loài (`src/data/biomeVariants.ts`). Khi bấm Chơi lại, `variantSeed` tăng lên và toàn bộ 6 loài đổi chỗ trốn mới không trùng lặp, bảo vệ 100% bởi bộ test tự động **`src/data/biomeSafety.test.ts` (63 test)**!

---

## 4. Kiến Trúc Phần Mềm & Multi-Biome Engine (Software Architecture)

### 4.1. Tech Stack Chuẩn
- **Ngôn ngữ:** TypeScript 5.8 (`strict: true`, `noUnusedLocals: true`, `noUnusedParameters: true`).
- **Build tool:** Vite 6 (`base: './'`, `target: 'es2022'`, tách chunk `pixi`).
- **Render Engine:** PixiJS `^8.9.2` (WebGL 2 phần cứng, 60 FPS ổn định).
- **Kiểm thử tự động:** Vitest (`npm test`).
- **Runtime Dependencies:** **Duy nhất `pixi.js`** — siêu gọn, mở app < 1 giây, dễ đóng gói Capacitor sang iOS & Android.

### 4.2. Sơ đồ Kiến trúc & Vòng Đời Tải Lười (Lazy-Loading Multi-Biome Flow)

```mermaid
flowchart TD
    Boot["Khoi dong GameApp.init()"] --> LoadMap["BiomeAssetLoader.loadWorldMap()\nChi tai world_map_bg.webp (~191 KB)"]
    LoadMap --> MapScene["WorldMapScene\nHien thi cac dao mo khoa + sao tien do"]
    MapScene -->|"Cham 1 hon dao"| Zoom["Hieu ung Zoom qua may (0.65s)"]
    Zoom --> LazyLoad["Song song: BiomeAssetLoader.loadBiome(biome)\nTai 1 nen WebP + 6 thu WebP (~550 KB)"]
    Zoom --> VoiceLoad["BilingualSpeechEngine.preloadBiomeVoices()\nGiai ma Web Audio Buffer cho 1-3 ngon ngu dang bat"]
    LazyLoad --> Mount["Mount activeBiomeRoot\nParallaxBiome + BiomeEncounters + HUD + Banner"]
    VoiceLoad --> Mount
    Mount -->|"Cham nut La Ban ve Ban Do"| Unmount["Destroy Pixi display tree\nAssets.unload() giai phong GPU VRAM\nclearVoiceBuffers() giai phong RAM am thanh"]
    Unmount --> MapScene
```

### 4.3. Cây Thư Mục Chuẩn & Trách Nhiệm Từng Module

```text
kinh-lup-tham-hiem/
├── index.html                          # Khung HTML, Landscape Guard, CSS Cổng Phụ Huynh & Lưới 8 Ngôn Ngữ
├── package.json                        # Scripts: dev, build (tsc + vite), preview, test (vitest)
├── tsconfig.json                       # TypeScript strict mode cho thư mục src/
├── vite.config.ts                      # base: './', tách manualChunks: { pixi }
├── docs/
│   ├── KE_HOACH_TONG_THE_DU_AN_KINH_LUP_THAM_HIEM.md
│   └── TIEU_CHUAN_KY_THUAT_VA_THIET_KE_TOAN_DIEN.md   # Bản sao tài liệu chuẩn này
├── public/
│   ├── manifest.webmanifest            # Cấu hình PWA (landscape, standalone)
│   ├── sw.js                           # Service Worker v2: chỉ precache vỏ lõi + World Map (< 350 KB)
│   ├── privacy.html                    # Chính sách quyền riêng tư COPPA / Apple Kids 1.3
│   ├── icons/                          # icon-192.png, icon-512.png, og-preview.jpg
│   └── assets/
│       ├── world_map_bg.webp           # Bản đồ quần đảo vẽ tay (191 KB)
│       ├── forest_bg.webp              # Nền Màn 1 (285 KB)
│       ├── garden_bg.webp              # Nền Màn 2 (278 KB)
│       ├── animals/<id>.webp           # Sprite từng loài vật tách nền trong suốt (40-75 KB/con)
│       └── voices/<lang>/<clip>.mp3    # Giọng đọc neural dễ thương cho 8 ngôn ngữ (vi,en,zh,ja,ko,fr,es,de)
├── scripts/
│   ├── generate_voices.py              # Script Edge-TTS sinh tự động toàn bộ MP3 cho 8 ngôn ngữ
│   └── process_assets.py               # Pipeline tách nền BFS Flood-Fill & nén WebP
├── tests/
│   ├── biomes.test.ts                  # Kiểm tra dữ liệu 12 con vật, 8 ngôn ngữ & tồn tại file thật trên ổ đĩa
│   ├── platformAdapter.test.ts         # Kiểm tra Save v3, migrate v2->v3, giới hạn 1-3 ngôn ngữ, Capacitor bridge
│   └── core.test.ts                    # Kiểm tra EventBus & Magnetic Snap
└── src/
    ├── main.ts                         # Điểm khởi chạy + đăng ký Service Worker ở bản PROD
    ├── vite-env.d.ts                   # Khai báo kiểu Vite client
    ├── core/
    │   ├── EventBus.ts                 # Hệ thống sự kiện định kiểu mạnh (animal:rescued, sun:progress...)
    │   ├── BiomeAssetLoader.ts         # Tải lười WebP từng màn & gọi Assets.unload() chống tràn VRAM
    │   ├── PlatformAdapter.ts          # WebPlatformAdapter + CapacitorPlatformAdapter + createPlatformAdapter()
    │   └── GameApp.ts                  # Nhạc trưởng trung tâm: Scene switching, Lifecycle pause/resume, Ticker
    ├── data/
    │   ├── languages.ts                # Danh mục 8 ngôn ngữ, màu badge, BCP-47, normalizeSelectedLanguages(1..3)
    │   ├── types.ts                    # Hợp đồng dữ liệu BiomeConfig, AnimalConfig, InteractionKind, WORLD_WIDTH/HEIGHT
    │   ├── biomes.ts                   # Cổng xuất BIOMES, getBiomeById, getUnlockedBiomes, getAnimalById, getAnimalName
    │   └── biomes/
    │       ├── forest.ts               # Cấu hình Màn 1: Khu Rừng Nắng Sớm
    │       ├── garden.ts               # Cấu hình Màn 2: Vườn Cỡ Hạt Đậu
    │       └── upcoming.ts             # Các đảo xem trước (coral, snow...)
    ├── input/
    │   └── UnifiedInput.ts             # Input thống nhất chuột/cảm ứng, Offset Lens -64px, Palm Rejection, Magnetic Snap
    ├── audio/
    │   ├── FoleyAudioEngine.ts         # Tổng hợp âm thanh thiên nhiên Web Audio, bảo vệ tai (-18 LUFS), dàn nhạc 92 BPM
    │   └── BilingualSpeechEngine.ts    # Phát âm 1-3 ngôn ngữ qua Web Audio Buffer (< 5ms) + fallback 3 tầng
    ├── gameplay/
    │   ├── BiomeEncounters.ts          # Động cơ 6 khuôn mẫu tương tác data-driven dùng chung cho mọi màn
    │   ├── StarlightLantern.ts         # Đèn Lồng Sao 6 cánh, mảnh sao bay về đèn & 2 nhạc cụ trại (nấm + chuông gió)
    │   └── ButterflyHint.ts            # Gợi ý Bướm Vàng tự bay sau 5s không phát hiện thú mới
    ├── visuals/
    │   ├── PainterlyTextures.ts        # Facade cache texture vẽ tay Canvas2D
    │   ├── textures/
    │   │   ├── canvasHelper.ts         # makeCanvas, sprinkleGrain, TextureCache
    │   │   ├── uiTextures.ts           # Kính lúp đồng thau, nút gỗ, huy hiệu, sổ tay da, 3 sticker
    │   │   └── propTextures.ts         # Cà rốt, bánh quy, hạt sồi, giọt sương, lá thu, cánh hoa, lá sen, cỏ 4 lá...
    │   ├── LivingAnimals.ts            # Rig con vật sống động (thở, nhìn theo tay, nhảy, vết bùn, đổi màu, gắn sticker)
    │   ├── ParallaxBiome.ts            # Dựng cảnh 6 lớp parallax + chuyển màu Ngày/Hoàng hôn/Đêm sao
    │   ├── XRayLensController.ts       # Điều khiển vòng mask X-Ray, đèn pin chiếu ấm, nhịp tim Nóng-Lạnh
    │   ├── StoryIntroOverlay.ts        # Hoạt cảnh mở màn không chữ Hồi 1 (chạm kính lúp -> gió thổi phân tán 6 mảnh sao)
    │   └── WorldMapScene.ts            # Bản đồ quần đảo, hiệu ứng zoom mây, sao tiến độ từng màn
    └── ui/
        ├── DiegeticHUD.ts              # HUD không chữ (< 5% màn hình) + hình bóng động vật cho từng màn
        ├── NamePronunciationBanner.ts  # Thẻ tên gỗ đa ngôn ngữ tự co giãn 1, 2 hoặc 3 viên pill
        ├── LivingFieldGuide.ts         # Sổ tay da khâu tay đa màn, ruy-băng chuyển đảo, 1-3 dòng ngôn ngữ, 3 sticker
        └── ParentalGateModal.ts        # Cổng toán học phụ huynh + Lưới chọn 1-3/8 ngôn ngữ + Mute + Reset
```

### 4.4. Vòng Đời Ứng Dụng Mobile (Lifecycle & Audio Focus)
`GameApp.bindAppLifecycle()` đăng ký qua `platform.onLifecycleChange`:
- Khi app ẩn xuống nền (`document.hidden`, `pagehide`, hoặc Capacitor `App.appStateChange({ isActive: false })`):
  - Dừng ngay giọng đọc (`speech.stop()`).
  - Tạm treo `AudioContext` (`audio.suspendForBackground()`).
  - Dừng vòng lặp render WebGL (`app.ticker.stop()`) để tiết kiệm 100% pin & GPU.
- Khi bé quay lại app (`isActive: true`):
  - Đánh thức `AudioContext` (`audio.resumeFromBackground()`) nếu không đang mute.
  - Khởi động lại `app.ticker.start()`.

---

## 5. Hệ Thống Gameplay Data-Driven & 6 Khuôn Mẫu Tương Tác

### 5.1. Vòng Đời Trạng Thái Loài Vật (`AnimalLifecycleState`)

```mermaid
stateDiagram-v2
    [*] --> locked : Co unlockAfterCount (vd: Cu Meo, Dom Dom)
    [*] --> hidden : 5 loai vat co ban
    locked --> hidden : Giai cuu du 5 loai vat khac
    hidden --> revealed : Soi kinh lup trong discoverRadius >= 0.55s
    revealed --> interacting : Be bat dau cham / keo / go / gat / lau
    interacting --> celebrating : Hoan thanh dieu kien tuong tac
    celebrating --> collected : Sau 0.85s bay nhe ve vi tri trai (campX, campY)
```

### 5.2. Đặc Tả 6 Khuôn Mẫu Tương Tác Chuẩn (`InteractionKind`)
Mỗi màn chơi bắt buộc có **6 loài vật** phân bổ đủ **6 khuôn mẫu** để nhịp chơi phong phú, không nhàm chán:

| STT | `InteractionKind` | Ví dụ Màn 1 (*Rừng*) | Ví dụ Màn 2 (*Vườn*) | Cơ chế chính | Cơ chế Tap-Assist (cho bé nhỏ) |
| :-: | :--- | :--- | :--- | :--- | :--- |
| 1 | `drag_feed` | Thỏ Nâu + Cà rốt | Kiến Thợ + Bánh quy | Kéo 1 món ăn vào hang (Magnetic Snap `135–165px`). | Chạm 1 lần (`moved < 28px`) vào món ăn để cho ăn ngay. |
| 2 | `knock_and_feed` | Sóc Đỏ + 3 Hạt sồi | Ốc Sên + 3 Giọt sương | Chạm 2 lần gõ cửa hốc/vỏ → hiện 3 món ăn → kéo từng món vào. | Chạm từng món ăn (`moved < 28px`) để cho ăn lần lượt. |
| 3 | `swipe_clear` | Nhím Gai + 6 Lá thu | Bướm Chúa + 6 Cánh hoa | Quét tay qua để thổi bay 6 lớp phủ vật lý (bay lượn theo trọng lực). | Chạm từng lá/cánh hoa để thổi bay; bay 5/6 là giải cứu ngay. |
| 4 | `rub_clean` | Ếch Cây + Lá sen | Bọ Rùa + Cỏ 4 lá | Soi dưới tấm lá nổi trên nước, chà tay làm sạch 5 đốm bùn tạo bong bóng. | Chạm trực tiếp nhiều lần lên con vật cũng lau sạch từng đốm bùn. |
| 5 | `tap_bloom` | Tắc Kè Hoa + 3 Quả mọng | Ong Mật + 3 Nụ hoa | Soi thấy con vật → 3 vật phẩm phát sáng nở ra → chạm chọn 2 cái (Tắc Kè bắn lưỡi & đổi màu!). | Bản chất đã là 1 chạm cực dễ. |
| 6 | `sky_climax` | **Cú Mèo Trắng** (Cao trào) | **Đom Đóm** (Cao trào) | Mở khóa sau khi tìm đủ 5 bạn → Kéo **Mặt Trời** xuống (`sunStartPos → sunSetPos`) chuyển cảnh Hoàng Hôn → Đêm Sao & Đèn Lồng bùng sáng! | Chạm 1 lần vào Mặt Trời sẽ tự trượt xuống hoàng hôn mượt mà. |

---

## 6. Hệ Thống Âm Thanh & Đa Ngôn Ngữ Toàn Cầu (Audio & 8-Language System)

### 6.1. Thông Số An Toàn Thính Giác Trẻ Nhỏ (`FoleyAudioEngine`)
- **Bộ lọc tần số cao:** `BiquadFilterNode` loại `lowpass` cắt tại **`9200 Hz`** (loại bỏ âm chói gắt hại tai trẻ nhỏ).
- **Nén động học (Compressor):** `threshold = -16 dB`, `knee = 18`, `ratio = 4`, `masterGain = 0.42` (mục tiêu dịu ấm **-18 LUFS**).
- **Âm thanh nổi (Stereo Panning):** Tự tính theo tọa độ X trong khung `1600px`: `pan = clamp((worldX / 1600) * 1.5 - 0.75, -0.75, 0.75)`.
- **Dàn nhạc Lửa Trại (Camp Orchestra):** Nhịp **92 BPM**, chia bước 1/8 (`stepDuration = 60 / 92 / 2`), thang âm **Đô Trưởng (C-Major)** vui tươi, không có nốt nghịch tai (bé chạm tổ hợp nào cũng nghe hòa âm hay!).

### 6.2. Hệ Thống 8 Ngôn Ngữ Phổ Biến & Cài Đặt 1–3 Ngôn Ngữ (`src/data/languages.ts`)

Phụ huynh mở Cổng Phụ Huynh (giải phép tính) để chọn **từ 1 đến tối đa 3 ngôn ngữ** hiển thị và phát âm theo đúng thứ tự ưu tiên (`1 → 2 → 3`). Mặc định lần đầu: `['vi', 'en']`.

| Mã | Nhãn | Ngôn ngữ | Màu Badge | BCP-47 | Giọng Neural Edge-TTS (trẻ em / ấm áp) | Rate | Pitch |
| :-: | :-: | :--- | :---: | :---: | :--- | :-: | :-: |
| `vi` | `VN` | Tiếng Việt | `#C94933` | `vi-VN` | `vi-VN-HoaiMyNeural` | `-8%` | `+20Hz` |
| `en` | `EN` | English | `#2F7D86` | `en-US` | `en-US-AnaNeural` *(giọng bé gái)* | `-6%` | `+6Hz` |
| `zh` | `ZH` | 中文 (Trung) | `#C43E3E` | `zh-CN` | `zh-CN-XiaoyiNeural` | `-8%` | `+14Hz` |
| `ja` | `JA` | 日本語 (Nhật) | `#C9527A` | `ja-JP` | `ja-JP-NanamiNeural` | `-8%` | `+16Hz` |
| `ko` | `KO` | 한국어 (Hàn) | `#3B67A8` | `ko-KR` | `ko-KR-SunHiNeural` | `-8%` | `+16Hz` |
| `fr` | `FR` | Français (Pháp) | `#525EA8` | `fr-FR` | `fr-FR-EloiseNeural` *(giọng bé gái)* | `-6%` | `+4Hz` |
| `es` | `ES` | Español (TBN) | `#D97228` | `es-ES` | `es-ES-ElviraNeural` | `-8%` | `+16Hz` |
| `de` | `DE` | Deutsch (Đức) | `#3E7D4B` | `de-DE` | `de-DE-AmalaNeural` | `-8%` | `+16Hz` |

### 6.3. Quy Tắc Hiển Thị & Phát Âm Động (1, 2 hoặc 3 Ngôn Ngữ)
- **Kiến trúc Web Audio Buffer (`BilingualSpeechEngine`):**
  - Chia sẻ chung `AudioContext` đã unlock từ `FoleyAudioEngine` → giải mã MP3 thành `AudioBuffer` cho độ trễ **< 5ms** trên cả iOS WKWebView và Android WebView.
  - Chỉ tải lười các file MP3 của **đúng màn đang chơi** và **đúng 1–3 ngôn ngữ đang bật**. Xóa bỏ buffer cũ ngay khi đổi ngôn ngữ hoặc về Bản Đồ.
  - Dự phòng 3 tầng: `Web Audio Buffer` → `HTMLAudioElement` → `window.speechSynthesis` (theo đúng mã `bcp47`).
- **Co giãn giao diện động:**
  - **Banner dưới đáy (`NamePronunciationBanner`):** 1 ngôn ngữ → 1 thẻ rộng `396px`; 2 ngôn ngữ → 2 thẻ `336px`; 3 ngôn ngữ → 3 thẻ `330px` nằm gọn trong khay gỗ `1068px`. Chữ tự co nhỏ nếu vượt ngưỡng ký tự (`> 7` chữ CJK hoặc `> 13` chữ Latin) để không bao giờ tràn viền. Đọc lần lượt `1 → 2 → 3` cách nhau `260ms`, sáng viền đúng thẻ đang đọc.
  - **Sổ Tay Sinh Vật (`LivingFieldGuide`):** Tự xếp 1, 2 hoặc 3 hàng thẻ dưới con vật; khi bật 3 ngôn ngữ tự nâng nhẹ vị trí con vật lên `y = -68`, `scale = 0.80` để bố cục trang giấy da luôn cân đối thoáng mắt.

---

## 7. Cấu Trúc Dữ Liệu Lưu Trữ Offline (Save Schema v3)

Khóa lưu trữ: `kinh_lup_tham_hiem_save_v3` (tự động migrate sạch từ `kinh_lup_tham_hiem_save_v2` và thuộc tính cũ `speechMode`).

```json
{
  "biomes": {
    "forest": {
      "rescuedAnimals": ["rabbit", "squirrel", "hedgehog"],
      "nightLit": false
    },
    "garden": {
      "rescuedAnimals": ["ant"],
      "nightLit": false
    }
  },
  "animalStickers": {
    "rabbit": ["flower_crown", "berry"],
    "ant": ["leaf_hat"]
  },
  "muted": false,
  "selectedLanguages": ["vi", "en", "ja"]
}
```

- **Quy tắc ràng buộc:** `normalizeSelectedLanguages()` luôn lọc bỏ mã không hợp lệ, khử trùng lặp, giữ tối thiểu `1` và tối đa `3` ngôn ngữ (mặc định `["vi", "en"]`).

---

## 8. Quy Trình Chuẩn Nhân Bản Màn Mới (SOP Thêm Màn 3 → Màn 12)

Để thêm bất kỳ thế giới mới nào (mất trung bình **1.5 – 2 giờ/màn**), thực hiện đúng 7 bước chuẩn sau:

1. **Sinh tranh nền bối cảnh (`1600×900`):** Phong cách màu nước Beatrix Potter × Studio Ghibli, bố trí sẵn 6 điểm ẩn náu rõ ràng theo bố cục ánh sáng, lưu nén tại `public/assets/<biomeId>_bg.webp` (`< 320 KB`).
2. **Sinh & tách nền 6 loài vật:** Mỗi con vẽ trên nền trắng sạch, tách nền bằng **BFS Flood-Fill + feather biên**, lưu tại `public/assets/animals/<animalId>.webp` (`<= 512px`, `< 75 KB`).
3. **Khai báo dữ liệu màn chơi:** Tạo mới `src/data/biomes/<biomeId>.ts` theo interface `BiomeConfig`:
   - Mở `unlocked: true`, gắn đúng tọa độ `mapX, mapY` trên Bản Đồ Thế Giới.
   - Điền đủ 6 con vật với đủ 6 `InteractionKind`, tọa độ `hideX/Y`, `campX/Y`, giai điệu `campNotes` giọng C-Major, và đủ 8 tên bản ngữ (`names: { vi, en, zh, ja, ko, fr, es, de }`).
   - Đăng ký vào mảng `BIOMES` trong `src/data/biomes.ts` và thêm `BiomeId` mới trong `src/core/EventBus.ts` (nếu mở Chương 2–3).
4. **Bổ sung đạo cụ & hình bóng riêng (nếu cần):**
   - Thêm hàm vẽ đạo cụ mới vào `src/visuals/textures/propTextures.ts` & `PainterlyTextures.ts`.
   - Thêm hình bóng nhỏ (`drawSilhouette`) cho 6 loài vật mới trong `src/ui/DiegeticHUD.ts` và biểu tượng ruy-băng đảo trong `src/ui/LivingFieldGuide.ts`.
5. **Sinh tự động 112 file giọng đọc (8 ngôn ngữ × 7 clip/màn):** Thêm 6 loài vật + 1 câu chúc mừng màn mới vào `CLIPS` trong `scripts/generate_voices.py` và chạy `python scripts/generate_voices.py`.
6. **Chạy Kiểm Thử Tự Động & Build:**
   ```bash
   npm test
   npm run build
   ```
   Bộ test `tests/biomes.test.ts` sẽ tự động soát: đủ 6 loài vật, đủ 6 kiểu tương tác, tọa độ hợp lệ, đủ 8 tên ngôn ngữ, và **xác minh 100% file WebP + MP3 tồn tại thật trên ổ đĩa**!
7. **Kiểm thử trực tiếp trên trình duyệt (QA Gate):** Kiểm tra Bản Đồ → zoom mây vào màn mới → soi X-Ray không viền trắng → giải cứu (cả kéo lẫn chạm 1 phát) → kiểm tra Banner 1/2/3 ngôn ngữ → Sổ Tay → 0 lỗi console, 0 lỗi mạng 404.

---

## 9. Lộ Trình 3 Chương / 12 Thế Giới / 72 Loài Vật

| Chương | Màn | Tên Thế Giới | 6 Loài Vật | Trạng thái |
| :---: | :-: | :--- | :--- | :---: |
| **Ch.1** | 1 | **Khu Rừng Nắng Sớm** *(Sunlit Forest)* | Thỏ Nâu, Sóc Đỏ, Nhím Gai, Ếch Cây, Tắc Kè Hoa, Cú Mèo Trắng | **Hoàn thiện** |
| **Ch.1** | 2 | **Vườn Cỡ Hạt Đậu** *(Tiny Clover Garden)* | Kiến Thợ, Ốc Sên, Bướm Chúa, Bọ Rùa, Ong Mật, Đom Đóm | **Hoàn thiện** |
| **Ch.1** | 3 | **Đáy Biển San Hô** *(Coral Reef Cove)* | Cá Hề, Sao Biển, Bạch Tuộc Con, Rùa Biển, Cá Ngựa, Sứa Phát Sáng | **Hoàn thiện** |
| **Ch.1** | 4 | **Vùng Tuyết Cực Quang** *(Snowy Aurora Peaks)* | Chim Cánh Cụt, Hải Cẩu Bông, Cáo Tuyết, Thỏ Bắc Cực, Tuần Lộc Con, Gấu Trắng | **Hoàn thiện** |
| **Ch.2** | 5 | **Thảo Nguyên Nắng Gió** *(Golden Savanna)* | Hươu Cao Cổ Con, Voi Con, Sư Tử Con, Chồn Meerkat, Ngựa Vằn, Chim Hồng Hạc | **Hoàn thiện** |
| **Ch.2** | 6 | **Nông Trại Hạnh Phúc** *(Cozy Farm)* | Gà Con, Cừu Bông, Bê Con, Lợn Hồng, Vịt Bầu, Mèo Mướp | **Hoàn thiện** |
| **Ch.2** | 7 | **Rừng Mưa Nhiệt Đới** *(Tropical Rainforest)* | Khỉ Con, Vẹt Cầu Vồng, Lười Nâu, Gấu Trúc Đỏ, Ếch Phi Tiêu, Chim Toucan | **Hoàn thiện** |
| **Ch.2** | 8 | **Ốc Đảo Sa Mạc** *(Desert Oasis)* | Cáo Tai To Fennec, Lạc Đà Con, Rùa Sa Mạc, Tắc Kè Cát, Bọ Hung Vàng, Cú Sa Mạc | **Hoàn thiện** |
| **Ch.3** | 9 | **Đầm Lầy Hoa Sen** *(Lotus Pond)* | Chuồn Chuồn, Vịt Trời, Cá Chép Koi, Rái Cá, Cò Trắng, Dế Mèn | **Hoàn thiện** |
| **Ch.3** | 10 | **Vương Quốc Khủng Long** *(Friendly Dino Valley)* | Khủng Long Cổ Dài, Khủng Long 3 Sừng, Khủng Long Bay, Khủng Long Gai, T-Rex Con, Rùa Cổ Đại | **Hoàn thiện** |
| **Ch.3** | 11 | **Thung Lũng Tre Xanh** *(Bamboo Valley)* | Gấu Trúc Lớn, Sếu Đầu Đỏ, Gấu Mèo Tanuki, Khỉ Tuyết, Cá Vàng, Đom Đóm Lam | **Hoàn thiện** |
| **Ch.3** | 12 | **Khu Vườn Trên Mây** *(Cloud Kingdom Finale)* | Kỳ Lân Con, Cừu Mây, Rồng Sao Tí Hon, Chim Phượng Hoàng Con, Sóc Cánh Bạc, Cá Voi Bay | **Hoàn thiện** |

---

## 10. Hướng Dẫn Đóng Gói Đa Nền Tảng (Web PWA → iOS → Android)

1. **Web / PWA (Sẵn sàng ngay):**
   - Chạy `npm run build` → triển khai thư mục `dist/` lên Cloudflare Pages / Vercel / Netlify (HTTPS để kích hoạt Service Worker `sw.js` chơi offline).
2. **Đóng gói iOS & Android bằng Capacitor (tái sử dụng 95–98% mã nguồn):**
   - Khởi tạo Capacitor trỏ `webDir: "dist"`, cài 5 plugin lõi: `@capacitor/haptics`, `@capacitor/preferences`, `@capacitor/app`, `@capacitor/screen-orientation`, `@capacitor/status-bar`.
   - `PlatformAdapter.ts` đã viết sẵn `CapacitorPlatformAdapter` tự kích hoạt khi chạy trong vỏ Native (`window.Capacitor.isNativePlatform()`).
   - **iOS (App Store — Kids Category ≤ 5):** Build `.ipa` trên Mac hoặc qua CI đám mây (**GitHub Actions macOS runner** / **Codemagic**). Cấu hình khóa ngang `UIInterfaceOrientationLandscapeLeft/Right`, ẩn status bar.
   - **Android (`.apk` / `.aab`):** Build trực tiếp trên Windows bằng Android Studio. Phát hành trực tiếp lên **Amazon Appstore (Fire Kids)** & **Samsung Galaxy Store**; với **Google Play**, phân phối hợp pháp thông qua **Nhà Phát Hành (Game Publisher)** đối tác.
