# Panduan Produksi Resmi — Yuk Kepoo v8.0 (*Kurzgesagt-Grade Reality*)

**Versi:** 8.0 (2 Desember 2026)  
**Shared Engine:** `shared-v5/` (`KurzgesagtUI.tsx`, `KurzgesagtAssets.tsx`, `SimPrimitivesV7.tsx`, `castRegistry.ts`, `audioEngineV5.mjs`)  
**Starter Kit Resmi:** `episodes/_template-v7/` (dikelola otomatis lewat `tools/new-episode.mjs` & `episodes/episodes-index.json`)  
**Aset Branding Resmi:** `assets-branding/logo-yuk-kepoo-v5-800.png`, `assets-branding/banner-yuk-kepoo-v5-2560x1440.png`  
**Episode Acuan v8:** `episodes/ep13-telinga-plop-di-pesawat/` *(v8.0 Pilot Kurzgesagt-Grade Reality)*  
**Episode Acuan v7:** `episodes/ep12-jari-keriput-di-air/` *(v7.2)*  
**Episode Acuan v6:** `episodes/ep11-keringat-udara-lembap-gerah/` *(v6.1)*  
**Episode Acuan v5:** `episodes/ep04-ac-16-derajat/`, `episodes/ep05-hp-lebih-kotor-dari-toilet/`, `episodes/ep06-ngantuk-habis-makan-siang/`, `episodes/ep07-harga-99-ribu-terasa-murah/`, `episodes/ep08-kenapa-menguap-menular/`, `episodes/ep09-pedas-terasa-panas-air-es/`, `episodes/ep10-suara-sendiri-di-voice-note/`

---

## 1. Prinsip Inti: 1 Identitas Kuat + 4 Lapisan Rotasi

### Yang TETAP (Jangkar Brand Yuk Kepoo)
- **Gaya Visual:** *Lineless vector* (nol outline hitam), *2-tone curved shading*, *directional rim-light* (`rimColor`), efek *glow*, dan partikel atmosfer (`AmbientParticles`).
- **Maskot & Karakter:** **Si Kepoo** (makhluk bulat koral berjambul `?` kuning menyala) dengan 6 kostum peran (`costume`) + sistem *Cast* Nusantara (`CHARACTER_PRESETS_V5`: `ilmuwan`, `kantoran`, `anakKos`, `sales`, `ibuWarung`, `mahasiswa`, `bapak`, `atlet`) serta `CrowdSilhouettesV5` di latar sosial.
- **Suara Narasi Resmi:** **`Orus`** (`gemini-2.5-flash-preview-tts`, *single-pass*).
- **HUD Sinematik:** `BrandMarkV5` (ikon wajah Si Kepoo di pojok kiri atas) + `CinematicSubtitleV5` (*Kinetic Word Emphasis*: angka/satuan `54px` emas, kata peringatan `52px` koral, kata solusi `50px` mint).
- **Keluarga Musik:** *Synth ambient* berprogresi ala *Kurzgesagt / Epic Mountain* + tekstur atmosfer + *music drop* + foley benda fisik.

### Yang SELALU BERGANTI Tiap Episode (Anti-Monoton)
1. **Atmosfer Ruang (`AtmosphericStageV5` + 16 `V5_THEMES`):** Panggung 3-lapis (*backdrop parallax* `0.35×`, *midground* aksi, *foreground silhouette* `1.35×`).
2. **Matriks Pemetaan Topik → Atmosfer (Catatan v8: kolom tema menjadi *palet induk*, bukan rotasi 5 tema per episode; `V5_THEMES` hanya boleh menggeser mood):**
   | Topik Episode | Tema Warna | Backdrop | Partikel | Synth Mood | Ambient Texture | Varian `DataImpactV5` |
   | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
   | AC / Cuaca / Malam | `indigo` | `room` | `frost` | `curiosity` | `breeze` | `bars` |
   | Biologi / Kuman / Tubuh | `plum` | `cellular` | `spores` | `mystery` | `micro` | `iconGrid` |
   | Ekonomi / Uang / Belanja | `emerald` | `nature` / `city` | `sparkles` | `playful` | `city` | `scaleCompare` |
   | Kota / Transportasi / Air | `teal` | `city` | `bubbles` | `curiosity` | `city` | `radial` |
   | Kebiasaan Pagi / Produktivitas | `daylight` | `city` | `sparkles` | `playful` | `daylight` | `iconGrid` |
   | Makanan / Psikologi / Hangat | `sunset` | `room` / `nature` | `embers` | `warm` | `daylight` | `scaleCompare` |
   | Eksperimen / Medis / Lab | `clinical` | `lab` | `bubbles` | `mystery` | `micro` | `radial` |
   | Gadget / AI / Internet | `cyber` | `cosmic` | `data` | `tense` / `wonder` | `tech` | `iconGrid` |
   | Antariksa / Fisika Kuantum | `cosmos` | `cosmic` | `sparkles` | `wonder` | `tech` | `radial` |
   | Sejarah / Evolusi / Iklim Panas | `savanna` | `nature` | `embers` | `warm` | `breeze` | `scaleCompare` |
   | Es / Laut Dalam / Fisika Dingin | `arctic` | `nature` | `frost` | `mystery` | `breeze` | `bars` |
   | Bencana / Energi / Reaksi Kimia | `volcano` | `cosmic` | `embers` | `tense` | `tech` | `bars` |
   | Budaya / Bahasa / Mitos / Sejarah | `parchment` | `room` | `sparkles` | `curiosity` | `daylight` | `iconGrid` |
   | Psikologi Sosial / Pop Culture / Makanan | `candy` | `room` | `bubbles` | `playful` | `city` | `scaleCompare` |
   | Ekologi / Hewan / Tumbuhan | `forest` | `nature` | `spores` | `wonder` | `breeze` | `iconGrid` |
   | Teknik / Arsitektur / Mesin / Matematika | `blueprint` | `lab` | `data` | `curiosity` | `tech` | `bars` |

---

## 2. Standar Emas Retensi & Storytelling v5.2

1. **Aturan Multi-Shot 3 Detik (`useMultiShotCamera`):**
   - Jangan biarkan satu babak `9 detik` diam dalam satu sudut pandang. Gunakan minimal 2–3 keyframe kamera per babak (*Close-Up → Snap-Cut Wide → Punch-In + Screen-Shake*).
2. **Zona Aman Platform (`SAFE_ZONE_V5`, `x <= 840`):**
   - Di bawah `y = 900`, pastikan Si Kepoo, karakter, dan label penting berada di `x <= 780` agar tidak tertutup deretan tombol Like/Comment/Share YouTube Shorts, TikTok, dan Reels.
3. **Kurangi Pil Teks, Utamakan Tipografi Diegetik (`StageBigStatV5`) & *Visual Gag*:**
   - Hindari menumpuk kotak pil judul di setiap babak. Gunakan `StageBigStatV5` yang menyatu di ruang tengah (`y = 360..600`) dan selipkan minimal **1 *visual easter egg* / *micro-comedy*** (mis. `SleepyCatGagV5`) untuk memicu komentar & *re-watch*.
4. **Struktur Naskah *Mid-Video Twist* + *True Grammatical Loop*:**
   - Di detik ke-20–25, masukkan pembalikan fokus (*"Tapi kejutan aslinya bukan soal..."*) yang diiringi **Music Drop (`musicDrops`)** `~0.45s` tepat sebelum kata kunci.
   - Pastikan klausa terakhir video menyambung secara tata bahasa ke kata pertama detik `00:00` (*"Karena di 10 menit pertama saat bangun..."* → *"75% fokus otakmu seharian penuh langsung ditentukan!"*).
5. **Foley Benda Fisik (`microSfx`) & Mastering Siaran `-14 LUFS`:**
   - Padukan musik synth dengan foley fisik sesuai aksi layar: `click` (tombol), `shutter` (snap cut kamera), `squish` (kuman/organik), `squeak` (lap kaca), `hum` (mesin berat), `coin` (uang/hemat), atau file WAV dari `assets-audio/`.
   - Pipeline `audioEngineV5.mjs` otomatis menormalisasi VO `Orus` ke **`-14 LUFS`** (`TP -1.2 dB`) via `loudnorm` dan menjaga puncak `music-bed.wav` dengan *tanh soft-limiter*.
6. **Master Encode Anti-Banding (`CRF 18` + Subtle Grain):**
   - `remotion.config.ts` template memakai `CRF 18` + `yuv420p`, sementara `AtmosphericStageV5` memberi layer *subtle grain* tipis (`opacity 0.026`) agar gradasi gelap tidak pecah saat dikompres ulang oleh TikTok/Reels/Shorts.
   - Tipografi `StageBigStatV5` menggunakan *drop-shadow glow* tunggal yang bersih tanpa bayangan ganda.

---

## 3. Aturan Novelty & Rotasi Karakter Tiap Episode (v5.3)

Agar setiap episode terasa selalu segar dan tidak pernah terkesan mengulang orang/adegan yang sama, setiap episode baru **WAJIB** membawa minimal **2 variasi baru yang belum dipakai di 2 episode terakhir**:
1. **Kombinasi *Cast* + Kostum Si Kepoo Baru:**
   - Untuk episode v7+, pilih pemeran tetap Warga Kepoo & Host dari `KEPOO_CAST_V7` di `shared-v5/castRegistry.ts` (`hostDetective`, `hostScientist`, `hostMerchant`, `diverMint`, `bocilGold`, `profViolet`, `wargaCyan`, `kokiBean`) dengan variasi `mood`, `action`, `moveTo`, dan properti tangan. *(Untuk episode warisan v5, gunakan `CHARACTER_PRESETS_V5`.)*
   - Pasangkan `SiKepooMascot` dengan kostum peran yang cocok (`scientist`, `detective`, `office`, `chef`, `sleepy`, `merchant`).
2. **Minimal 1 Elemen Segar Baru di Panggung:**
   - Properti/ilustrasi kustom baru sesuai topik, *visual gag* baru, kerumunan `CrowdSilhouettesV5`, atau variasi blocking (misalnya duduk `seated`, berjalan `walk`, atau duet 2 karakter berbeda profesi).

### Log Rotasi Episode (Cek Sebelum Memulai Episode Baru)
| Episode | Tema Utama | Grafik Data | Cast Tokoh | Kostum Si Kepoo | Visual Gag / Elemen Unik |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **EP 04** | `indigo` | `bars` | Tokoh standar kaus kuning (remot AC) | Polos (`none`) | X-Ray kompresor `100%` |
| **EP 05** | `plum` | `bars` | Tanpa manusia | Polos (`none`) | Zoom-out mikroskop → layar HP thermal |
| **EP 06** | `daylight` → `emerald` | `radial` | Kaus cyan + hijab mint | Polos (`none`) | Kucing teler `zZz` → bangun kacamata hitam |
| **EP 07** | `emerald` → `cyber` | `scaleCompare` | Rambut keriting + hijab + flash sale | Polos (`none`) | Dompet bersayap → dompet santai kacamata |
| **EP 08** | `clinical` → `sunset` → `cyber` → `indigo` → `emerald` | `iconGrid` | `kantoran` (`seated`), `ilmuwan`, `bapak`, `mahasiswa`, `CrowdSilhouettesV5` | `detective`, `scientist`, `sleepy` | Timer interaktif `TAHAN MENGUAP`, `BrainRadiatorV5`, `YawningDogGagV5` |
| **EP 09** | `sunset` → `plum` → `teal` → `daylight` → `emerald` | `radial` | `anakKos`, `ibuWarung` | `chef` | `FieryChiliBowlV5`, `OilWaterSpreadV5`, `CaseinSoapHeroV5`, `ChiliFirefighterGagV5` |
| **EP 10** | `teal` → `indigo` → `cyber` → `daylight` → `emerald` | `bars` | `sales` (`phone` & `megaphone`), `kantoran` | `office` | `VoiceNoteBubbleV5`, `SkullBassSubwooferV5`, `BlindTestTrophyV5`, `MiniSubwooferGagV5` |
| **EP 11 (v6.1)** | `sunset` → `clinical` → `teal` → `indigo` → `emerald` | *Full-Bleed Diegetic* (`DiegeticCalloutV6`) | Latar dunia *9:16* **bebas manusia** (`public/scenes/*.png`) + aktor animatif **Warga Kepoo (`cyan`)** (`fan`/`remote`, `sweating`) | `merchant` (Host reaktif di Hook & Close) | Zoom Makro→Mikro pori kulit (`ZoomDiveTransitionV6`), perbandingan kondisi fisik nyata, musik CC0 `earth.mp3` + SFX WAV |
| **EP 12 (v8.0)** | Palet induk `P12` (`bath`/`skin`/`rain`) | *Kurzgesagt-Grade Reality* (`BathSceneV8`, `SkinVasoconstrictionV8`, `RainTireMorphV8`, `NewcastleLabV8`) | 100% vektor penuh (`diverMint`, `bocilGold`, `wargaCyan` di tepi kolam & meja lab) | `detective` (`hostDetective`) | Kolam keramik *full-bleed* + tangan utuh berkerut & mitos spons, transisi tangan penuh → *smooth zoom* ke histologi kulit & pembuluh menyempit, morph alur jari ke ban hujan, eksperimen lab kelereng `+12%` & bukti saraf rusak + `REFERENCE.md` |
| **EP 13 (v8.0 Pilot)** | Palet induk `P13` (`sky`/`cabin`/`anatomy`) | *Kurzgesagt-Grade Reality* (`SkyClimbShotV8`, `CabinInteriorV8`, `EarAnatomyV8`) | 100% vektor penuh (`wargaCyan`, `bocilGold`, `kokiBean`, `profViolet` duduk di kursi kabin) | `scientist` (`hostScientist`) | *Scale zoom* menerus kabin → telinga warga, anatomi koronal utuh konsisten lintas babak (pinna, osikula, koklea, saluran Eustachius & otot langit-langit lunak), `FlightPathInsetV8`, `PressureGaugeV8`, loop balik langit + `REFERENCE.md` |
| **EP 14 (v8.0)** | Palet induk `P14` (`cafe`/`anatomy`) | *Kurzgesagt-Grade Reality* (`CafeIceCreamSceneV8`, `HeadBrainFreezeAnatomyV8`) | 100% vektor penuh (`wargaCyan`, `bocilGold` di lantai kafe senja) | `chef` (`hostChef`) | Kafe es berry *full-bleed* + mitos otak membeku, transisi profil kepala utuh → *smooth zoom* sagital (otak tetap hangat, palatum, arteri menyempit→melebar, saraf trigeminal ke nyeri alih dahi, lidah hangat naik ke palatum) + `REFERENCE.md` |
| **EP 15+** | *(Wajib beda dari EP 13–14)* | **Wajib Standar v8.0 (*Kurzgesagt-Grade Reality*)** | 1 palet induk dari 16 `V5_THEMES` (belum dipakai di 2 episode terakhir) + pola visual **selain `scale-zoom`** (karena EP 12–14 memakai `scale-zoom`) + variasi `KEPOO_CAST_V7` | Selektif (`office` / `sleepy` / `merchant`) | Wajib `REFERENCE.md` + Art Bible 3-lapis cahaya, 1 pola visual utama dari Katalog 8 Pola + 4 jenis shot, `ThinLabelV8` ≤1 aktif, wajib `npm run qa` (18-tile 6×3 + rubrik v8 ≥4/5), stereo + `bt709` + `TP <= -1.2 dBTP` |

---

## 3B. Standar Permanen Yuk Kepoo v7.2 (*Living Vector Simulation & Scale Studio*)

Mulai **EP 12 dan seluruh episode berikutnya (`EP 13+`)**, berlaku standar wajib berikut:
1. **PNG Hanya Untuk Latar Lingkungan Kosong — Objek Utama Wajib 100% Vektor Hidup (`LivingStageV7` + `SimPrimitivesV7`):** File PNG (`public/scenes/*.png`) hanya dipakai sebagai latar ruangan/kolam/skyline kosong tanpa tokoh & tanpa objek utama statis. Gunakan `LivingStageV7` (mendukung **parallax 3 lapis** `farLayer` `0.35x` / `children` `1.0x` / `nearLayer` `1.35x`) dan primitif siap pakai di `SimPrimitivesV7.tsx` (`BezierFlowV7`, `DeformSurfaceV7`, `LiquidSurfaceV7`, `AnimatedCounterV7`).
2. **Komponen Sekunder Alami Wajib Bergerak (`AmbientMotionLayerV7`):** Bila ada air, uap panas, angin/udara, sinar cahaya, hujan, atau aliran darah di dalam adegan, **semua harus terus bergerak aktif** (`rays`, `steam`, `air`, `water`, plus partikel lokal di simulasi). Tidak boleh ada latar yang terasa seperti poster diam.
3. **Aktor Animatif Multi-Bentuk & Character Bible (`KepooShape`, `KepooAccessory`, `KEPOO_CAST_V7`):** Pakai preset di `castRegistry.ts` (`diverMint`, `bocilGold`, `profViolet`, `wargaCyan`, `hostDetective`, dll.) yang sudah otomatis memakai kedip & ayunan terdesinkronisasi (`phaseOffset`), properti tangan terikat ke pivot lengan, `moveTo` *locomotion*, dan `moodAt` *spring*. Saat masuk mikro-anatomi penuh (`LiveLensDiveV6`), biarkan simulasi vektor hidup menguasai 100% layar tanpa tertutup karakter.
4. **Audio Stereo 48 kHz + `foleyBeds` + `bt709` + Batas `-1,2 dBTP`:** `audioEngineV5.mjs` menghasilkan `music-bed.wav` **stereo 2 kanal**, mendukung *foley* lingkungan per babak (`foleyBeds`), *panning* SFX (`pan: -1..1`), mode `seamlessLoop`, *soft-limiter* ceiling `0.62` untuk track CC0, resampling FFmpeg `aresample`, serta peringatan otomatis lisensi CC BY (`music/corporate/*`). Semua `remotion.config.ts` wajib mengaktifkan `Config.setColorSpace("bt709")`.
5. **QA Otomatis & *Contact-Sheet* 6×3 Wajib Sebelum Render MP4:** Gunakan `npm run qa` (`tools/verify-episode.mjs <slug> --qa`) untuk menghasilkan `out/qa-contact-sheet.png` berisi 18 frame berurutan dari awal hingga akhir, lalu periksa visual sebelum render `.mp4`.

---

## 3C. Standar Permanen Yuk Kepoo v8.0 (*Kurzgesagt-Grade Reality*)

Mulai **EP 13 (pilot) dan seluruh episode berikutnya (`EP 14+`)**, standar kualitas visual dan kenyataan berikut wajib dipenuhi di atas pipeline v7.2:

1. **Art Bible (Cahaya, Shading, Kedalaman, Palet):**
   - **Satu arah cahaya** konsisten per episode (standar: dari **kiri atas**).
   - **Resep shading 3 lapis** untuk setiap bentuk hero tanpa outline hitam: *base linearGradient* (terang → dasar → gelap) + *highlight* tepi kiri atas + bayangan lebih gelap di sisi berlawanan, ditambah bayangan kontak lembut (`feGaussianBlur`).
   - **1 palet induk per episode + 1 warna aksen twist:** Tema (`V5_THEMES` / palet lokal) hanya boleh menggeser *mood* (hangat/gelap/nyeri), tidak berganti 5 warna dunia berbeda dalam 1 menit.
   - **3 lapis kedalaman nyata & `farBlur`:** Lapisan jauh memakai `farBlur` / haze atmosfer, lapisan tengah aksi, lapisan dekat elemen besar keluar tepi frame, dan seluruh latar **full-bleed sampai `y = 1920`** (tidak ada sepertiga bawah kosong gelap).
   - **Kepadatan detail bertingkat:** siluet jauh sederhana → lingkungan sedang → objek hero minimal 3 tingkat detail.
2. **Bahasa Kamera Sinematik & Katalog 8 Pola Visual (Anti-Monoton):**
   - Setiap episode tetap wajib memakai **4 jenis shot** (wide, medium, close-up, mikro/detail) dengan `focalOrigin="0px 0px"` dan helper `frameOn(px, py, scale)` pada `LivingStageV7` (satu "shot" baru = *cut* atau `Δscale >= 0.2`).
   - **Dilarang memakai pola visual utama yang sama 2 episode berturut-turut.** Pilih 1 pola yang paling cocok dengan topik dari Katalog 8 Pola berikut:
     1. **`scale-zoom`** *(Makro → Mikro menerus)*: khusus topik biologi, anatomi, material, atau mekanisme di dalam benda.
     2. **`ab-split`** *(Simulasi A/B Berdampingan)*: dua skenario berjalan paralel di satu panggung untuk membandingkan sebab-akibat (ekonomi, kebiasaan, fisika harian).
     3. **`domino-pan`** *(Tracking Rantai Sebab-Akibat)*: kamera menggeser menyamping (*pan*) mengikuti urutan pemicu → reaksi → dampak tanpa menukik ke mikro.
     4. **`cutaway`** *(Kupas Lapisan / X-Ray Sistem)*: bangunan, mesin, kota, atau sistem digital dikupas lapis demi lapis di tempat untuk melihat alur kerja internalnya.
     5. **`interactive-test`** *(Tes Penonton / POV)*: buka dengan tantangan atau ilusi singkat ke penonton (seperti timer/eksperimen), baru bedah mekanisme di baliknya.
     6. **`time-lapse`** *(Lompatan Waktu / Evolusi)*: panggung utama tetap, sementara waktu bergerak cepat menunjukkan perubahan jangka panjang (sejarah, iklim, penuaan, kebiasaan).
     7. **`scale-compare`** *(Perbandingan Skala Ekstrem)*: menyandingkan objek raksasa vs mikro atau angka kecil vs masif dalam satu garis perbandingan visual ala Kurzgesagt.
     8. **`map-journey`** *(Perjalanan Peta / Rute Alur)*: mengikuti pergerakan sinyal, paket, energi, atau rute geografis dari titik asal ke tujuan di dunia yang luas.
3. **Disiplin Teks & Tipografi Diegetik:**
   - **Maksimal 1 label aktif dalam satu waktu** memakai `ThinLabelV8` (titik jangkar + garis halus) atau `DiegeticCalloutV6` dengan `until`.
   - Tanpa kartu daftar teks atau pil bertumpuk di akhir video: tips atau solusi ditunjukkan sebagai **aksi karakter / simulasi**.
4. **Kenyataan & Fact-Check (`REFERENCE.md`):**
   - Sebelum menggambar, buat `REFERENCE.md` di folder episode berisi: (a) daftar komponen yang **harus terlihat benar** secara anatomi/fisika/lingkungan, dan (b) **tabel fakta** bersumber resmi.
   - Angka di layar wajib sama persis dengan VO, dan **satu komponen anatomi/mekanisme yang sama dipakai ulang lintas babak** agar hubungan sebab-akibat terbaca konsisten.
5. **Gerak Bermotivasi Nyata:**
   - Event utama memakai `spring` (dengan *anticipation* & *overshoot*); osilasi `sin` hanya untuk gerak ambient.
   - Efek atmosfer harus termotivasi oleh sumber nyata di adegan (mis. sorotan cahaya dari jendela kabin, awan berarak), bukan overlay garis generik di ruang anatomi.
6. **QA Contact Sheet 18 Frame & Rubrik v8 (Skor 1–5, Wajib `>= 4` Semua):**
   - Jalankan `npm run qa` untuk menghasilkan `out/qa-contact-sheet.png` **18 tile (6×3)** dan nilai 7 kriteria berikut sebelum render MP4:
     1. **Kenyataan:** objek (pesawat, kabin, organ/alat) langsung dikenali tanpa teks label & sesuai `REFERENCE.md`.
     2. **Konsistensi:** angka/label sama dengan VO & tidak saling bertentangan antar babak.
     3. **Kedalaman:** 3 lapis ruang terbaca jelas + blur/haze di lapis jauh.
     4. **Cahaya:** satu arah cahaya konsisten + shadow & highlight di objek hero.
     5. **Komposisi:** *full-bleed* tanpa area kosong/gelap `> 25%` frame + variasi 4 jenis shot.
     6. **Teks:** maksimal 1 label aktif per shot, tanpa kartu teks berat & subtitle tidak saling menimpa.
     7. **Gerak:** tidak ada frame terasa statis `> 2 dtk` & transisi/event memakai `spring`.

---

## 4. Alur Kerja Episode Baru (Skala Produksi Rutin)

1. **Siapkan Folder Otomatis v7 + Riset Kenyataan (1 Perintah + Cek Rotasi):**
   ```powershell
   npm run new -- ep15-topik-baru --theme=blueprint --pattern=cutaway
   cd episodes/ep15-topik-baru
   ```
   Script `tools/new-episode.mjs` menyalin `episodes/_template-v7/`, membuat junction `node_modules`, dan menampilkan catatan rotasi dari `episodes/episodes-index.json`. **Isi `REFERENCE.md`** (daftar "harus terlihat benar" + tabel fakta) sebelum menulis audio atau visual.
2. **Validasi & Produksi Audio:** Isi `EPISODE_CONFIG` (`segments`, `beats`, `musicTrack`, `musicTrackTwistAt`, `foleyBeds`, `seamlessLoop`, `microSfx`), lalu jalankan:
   ```powershell
   npm run vo:check
   npm run vo:demo   # (preview ritme cepat offline)
   npm run vo        # (produksi VO Orus + Whisper + VO_ENV + music-bed.wav stereo)
   ```
3. **Rakit Visual, QA Contact-Sheet 6×3, & Render:**
   ```powershell
   npm run qa        # (tsc + --check audio + durasi + render 18-tile qa-contact-sheet.png)
   npm run render    # (render MP4 1080x1920 CRF 18 bt709)
   npm run verify    # (verifikasi ukuran MP4, bt709, -14 LUFS, dan TP <= -1.2 dBTP)
   ```
   Catat episode yang sudah dirilis ke `episodes/episodes-index.json` dan putar penuh MP4 hasil akhir untuk *ear-test* sebelum upload.
