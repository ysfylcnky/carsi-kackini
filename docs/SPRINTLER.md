# Sprint Planı — Çarşı Kaçkını

Her sprint yaklaşık **1 hafta**. Başlatmak için `/sprint N`, bitirmek için `/sprint-bitir`.

## Genel bakış

| Sprint | Ad | Tahmini tarih | Durum |
|---|---|---|---|
| 0 | Planlama ve repo | 20 Eki | ✅ Tamamlandı (bitiş: 2026-10-20) |
| 1 | İskelet: küp karakter, 3 şerit | 21 – 27 Eki | ⏳ Bekliyor |
| 2 | Sonsuz yol, zıplama, eğilme | 28 Eki – 3 Kas | ⏳ Bekliyor |
| 3 | Engeller, çarpışma, oyun bitti | 4 – 10 Kas | ⏳ Bekliyor |
| 4 | Altın, skor, rekor, kovalayan mantığı | 11 – 17 Kas | ⏳ Bekliyor |
| 5 | Kapalıçarşı sahnesi (görsel kimlik) | 18 – 24 Kas | ⏳ Bekliyor |
| 6 | Karakterler ve animasyonlar | 25 Kas – 1 Ara | ⏳ Bekliyor |
| 7 | Güçlendirmeler, ses, titreşim | 2 – 8 Ara | ⏳ Bekliyor |
| 8 | Menü, cila, performans, dağıtım | 9 – 15 Ara | ⏳ Bekliyor |

> Teslim tarihi daha erkense Sprint 7 ve 8 birleştirilir; "Kesilebilir" işaretli görevler çıkarılır.

**Altın kural:** Önce **küplerle** oynanabilir oyun (Sprint 1-4), sonra **güzellik** (Sprint 5-8). Tasarım işleri paralelde erkenden başlar çünkü modeller/sesler zaman alır.

---

## Sprint 0 — Planlama ve repo ✅

- [x] Oyun konsepti ve isim
- [x] Sprint planı, tasarım rehberi, dağıtım rehberi
- [x] `/sprint` ve `/sprint-bitir` komutları
- [x] Git reposu ve ilk commit

---

## Sprint 1 — İskelet: küp karakter, 3 şerit

**Hedef:** Telefonda açılan, 3D zeminde kayan bir küp.

- [ ] Expo projesini oluştur (TypeScript, Expo Router şablonu). Repo klasörü boş olmadığı için geçici klasörde oluşturup dosyaları repoya taşı; `.gitignore` ve `README.md`'yi birleştir.
- [ ] Gereksiz şablon ekranlarını temizle; sadece `app/index.tsx` (geçici menü: "Oyna" butonu) ve `app/oyun.tsx` kalsın.
- [ ] 3D paketleri kur: `three`, React Three Fiber native, `expo-gl` (kurulum öncesi güncel R3F native dokümanına bak: `@react-three/fiber/native` mi `@react-three/native` mı?).
- [ ] Oyun ekranında Canvas: düz zemin (uzun düzlem), ışık, karakter yerine küp.
- [ ] Kamera: oyuncunun arkasında, hafif yukarıda, oyuncuyu takip ediyor.
- [ ] `react-native-gesture-handler` ile sağa/sola kaydırma → küp 3 şerit arasında yumuşak geçiş (lerp).
- [ ] Zemin sabit hızla akıyor gibi görünsün (zemin dokusu veya çizgiler kayıyor).

**Bitti sayılır:**
- [ ] iPhone ve Android'de Expo Go (veya development build) ile açılıyor.
- [ ] Kaydırınca küp anında ve akıcı şerit değiştiriyor, dışarı taşmıyor.

**Telefonda test:** Hızlı art arda sağ-sağ-sol kaydır; küp sınırda kalıyor mu, takılma var mı?

**🎨 Paralel tasarım işi:** `docs/TASARIM.md`'deki renk paletini ve karakter fikirlerini netleştir; Kapalıçarşı referans fotoğrafları topla (`assets/referans/`, repoya ekleme, sadece yerelde).

---

## Sprint 2 — Sonsuz yol, zıplama, eğilme

**Hedef:** Durmadan ilerleyen yol ve tam hareket seti.

- [ ] zustand store: oyun durumu (`menu` / `oynuyor` / `durdu` / `bitti`), hız, mesafe.
- [ ] Yol parçaları (segment): sabit sayıda parça, oyuncunun arkasında kalan parça öne taşınır (nesne havuzu).
- [ ] Hız zamanla artsın (üst sınırlı).
- [ ] Yukarı kaydır → zıplama (yerçekimi ile, havadayken tekrar zıplama yok).
- [ ] Aşağı kaydır → eğilme (kısa süre, çarpışma kutusu küçülür). Havadayken aşağı kaydır → hızlı iniş.
- [ ] Duraklat butonu ve devam et.

**Bitti sayılır:**
- [ ] 2 dakika oynanınca yol bitmiyor, kasma/bellek artışı yok.
- [ ] Zıplama ve eğilme hissi tutarlı (her seferinde aynı yükseklik/süre).

**Telefonda test:** 2-3 dakika aralıksız oyna; hız artıyor mu, FPS düşüyor mu?

**🎨 Paralel:** Hazır model kaynaklarını tara (Kenney, Quaternius, Poly Pizza), Kapalıçarşı'ya uyacak parçaları listele.

---

## Sprint 3 — Engeller, çarpışma, oyun bitti

**Hedef:** Gerçek bir oyun: engellerden kaç, çarparsan kaybet.

- [ ] 3 engel tipi (şimdilik renkli kutular):
  - **Zıplanacak:** halı rulosu / baharat çuvalı (alçak)
  - **Eğilinecek:** sarkan lamba (yüksek)
  - **Şerit kapatan:** çaycı / hamal / turist grubu (tam boy)
- [ ] Engel üretici: her satırda **en az bir geçilebilir şerit** garanti.
- [ ] Engeller de nesne havuzundan gelsin.
- [ ] Basit kutu (AABB) çarpışma kontrolü.
- [ ] Oyun bitti ekranı: mesafe, "Tekrar oyna", "Ana menü".
- [ ] Zorluk: hız arttıkça engel sıklığı artsın.

**Bitti sayılır:**
- [ ] İmkânsız engel dizisi hiç çıkmıyor.
- [ ] Çarpışma "haksız" hissettirmiyor (kutular görsellerden biraz küçük).

**Telefonda test:** 10 oyun oyna; haksız ölüm oldu mu? Not al.

**🎨 Paralel:** Ana karakter ve halıcı amca için model kaynağına karar ver (hazır / AI ile üret / Blender). Kararı `docs/TASARIM.md`'ye yaz.

---

## Sprint 4 — Altın, skor, rekor, kovalayan mantığı

**Hedef:** Oynamak için sebep: puan, rekor ve peşindeki halıcı.

- [ ] Altınlar: düz sıra ve zıplama yayı şeklinde diziler; toplanınca kaybolsun.
- [ ] Skor = mesafe + altın; ekranda HUD (skor, altın sayısı).
- [ ] Rekor ve toplam altın AsyncStorage'a kaydedilsin.
- [ ] **Kovalayan mantığı:** yandan sürtünme (tam çarpma değil) → oyuncu sendeler, halıcı amca (şimdilik kutu) yaklaşır; birkaç saniye içinde ikinci sürtünme → yakalandın. Süre geçerse halıcı geride kalır.
- [ ] Oyun bitti ekranında "Yeni rekor!" gösterimi.
- [ ] Hız / engel / altın değerlerini tek dosyada topla (`src/oyun/sabitler.ts`) ve dengele.

**Bitti sayılır:**
- [ ] Uygulama kapatılıp açılınca rekor duruyor.
- [ ] Sendeleme + yakalanma mekaniği anlaşılır.

**Telefonda test:** Arkadaşına oynat, hiçbir şey anlatma; ne anlamadığını not et.

**🎨 Paralel:** Ses listesini (`docs/TASARIM.md`) çıkar; esnaf seslerini ("Abi bi çay iç!", "Bakmak bedava!") kendin/arkadaşlarınla kaydet.

---

## Sprint 5 — Kapalıçarşı sahnesi

**Hedef:** Küpler gidiyor, çarşı geliyor.

- [ ] Model hattı: Blender → `.glb` → sıkıştırma (gltf-transform) → `assets/models/`.
- [ ] Yol parçası: taş zemin + iki yanda dükkân cepheleri + kemerli tavan (modüler, birkaç varyasyon).
- [ ] Dükkân çeşitleri: kuyumcu, halıcı, baharatçı, lambacı, çaycı (varyasyonla tekrar hissini kır).
- [ ] Engel kutularının yerine gerçek modeller: halı rulosu, çuval, sarkan lamba, çaycı tezgâhı vb.
- [ ] Altın modeli (dönen sikke).
- [ ] Işık: sıcak lamba ışığı + hafif sis; renk paleti `docs/TASARIM.md`'ye uygun.
- [ ] Performans ölçümü: düşük-orta bir Android'de FPS'e bak, gerekirse model sadeleştir.
- [ ] Her yeni varlık `docs/LISANSLAR.md`'ye yazılsın.

**Bitti sayılır:**
- [ ] Ekran görüntüsü alınca "bu Kapalıçarşı" deniyor.
- [ ] Orta seviye Android'de akıcı (hedef ~60 FPS, en az 30).

**Telefonda test:** Aynı telefonda Sprint 4 ile FPS karşılaştır.

---

## Sprint 6 — Karakterler ve animasyonlar

**Hedef:** Turist ve halıcı amca canlanıyor.

- [ ] Turist modeli (sırt çantası, şapka, fotoğraf makinesi) — rig'li `.glb`.
- [ ] Halıcı amca modeli (bıyık, yelek, omzunda rulo halı) — rig'li `.glb`.
- [ ] Animasyonlar (Mixamo vb.): koşma, zıplama, kayma/eğilme, sendeleme, düşme; halıcı için koşma ve "yakaladım" sevinci.
- [ ] Animasyon geçişleri oyun durumuna bağlansın.
- [ ] Yakalanma sahnesi: halıcı yetişir, kısa kamera yaklaşması, "Halıyı aldın! 🧞" ekranı.

**Bitti sayılır:**
- [ ] Animasyon geçişlerinde kopukluk / kayma yok.
- [ ] Yakalanma anı komik ve net.

**Telefonda test:** Yakalanma sahnesini birkaç kişiye göster, tepkilerine bak.

---

## Sprint 7 — Güçlendirmeler, ses, titreşim

**Hedef:** Oyunun "tadı tuzu".

- [ ] 🧞 Uçan halı: birkaç saniye havada, engellerin üstünden, altın yağmuru.
- [ ] 🍬 Lokum: altın mıknatısı.
- [ ] 🧿 Nazar boncuğu: bir çarpmayı affeder, kırılma efekti.
- [ ] Güçlendirme süresi HUD'da görünsün.
- [ ] Ses efektleri: altın, zıplama, kayma, çarpma, sendeleme, güçlendirme alma.
- [ ] Müzik: menü ve oyun içi (hız arttıkça tempo hissi).
- [ ] Esnaf sesleri rastgele aralıklarla; halıcı yaklaşınca "Abi bi çay iç!".
- [ ] Titreşim: çarpma (güçlü), altın (hafif), sendeleme (orta).
- [ ] Ayarlar ekranı: müzik, efekt, titreşim aç/kapa (kaydedilsin).

**Bitti sayılır:**
- [ ] Sessiz modda ve kulaklıkla düzgün çalışıyor.
- [ ] Ayarlar uygulama yeniden açılınca korunuyor.

**Telefonda test:** 5 dakika oyna; ses tekrarı rahatsız ediyor mu?

---

## Sprint 8 — Menü, cila, performans, dağıtım

**Hedef:** Teslim edilebilir, sunulabilir oyun.

- [ ] Ana menü: arka planda yavaş akan çarşı sahnesi, logo, "Oyna", "Ayarlar", "Nasıl oynanır", rekor.
- [ ] Nasıl oynanır ekranı (3-4 kart, kaydırma hareketleri).
- [ ] Uygulama ikonu ve açılış ekranı (splash).
- [ ] Font: başlık ve gövde fontları (`docs/TASARIM.md`).
- [ ] Performans turu: bellek, FPS, açılış süresi, model boyutları.
- [ ] Hata avı: 20 oyun iPhone + 20 oyun Android.
- [ ] EAS preview build → Android APK (telefonda Expo'suz çalışıyor).
- [ ] iPhone: Apple Developer hesabı alındıysa TestFlight / ad hoc build (bkz. `docs/TELEFONDA-CALISTIRMA.md`).
- [ ] README'ye ekran görüntüleri / kısa video.
- [ ] Sunum için 30-60 sn oynanış videosu.

**Bitti sayılır:**
- [ ] APK, Expo veya bilgisayar olmadan telefonda açılıp oynanıyor.
- [ ] README, oyunu hiç görmemiş birine projeyi anlatıyor.

---

## Kesilebilir (zaman kalırsa)

| Fikir | Not |
|---|---|
| Karakter mağazası (altınla kostüm) | Fes, yelek vb. |
| Günlük görevler | "Bugün 3 kez uçan halıya bin" |
| Gece çarşısı modu | Farklı ışık / renk |
| Mahalle değişimi | Kapalıçarşı → Mısır Çarşısı geçişi |

## Sonraya (sprint sırasında gelen fikirler)

| Fikir | Hangi sprintte geldi |
|---|---|
