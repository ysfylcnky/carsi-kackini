# Sprint 2 — Sonsuz yol, zıplama, eğilme

**Hedef:** Durmadan ilerleyen yol ve tam hareket seti.

- [x] zustand store: oyun durumu (`menu` / `oynuyor` / `durdu` / `bitti`), hız, mesafe.
- [x] Yol parçaları (segment): sabit sayıda parça, oyuncunun arkasında kalan parça öne taşınır (nesne havuzu).
- [x] Hız zamanla artsın (üst sınırlı).
- [x] Yukarı kaydır → zıplama (yerçekimi ile, havadayken tekrar zıplama yok).
- [x] Aşağı kaydır → eğilme (kısa süre, çarpışma kutusu küçülür). Havadayken aşağı kaydır → hızlı iniş.
- [x] Duraklat butonu ve devam et.

**Bitti sayılır:**
- [ ] 2 dakika oynanınca yol bitmiyor, kasma/bellek artışı yok.
- [ ] Zıplama ve eğilme hissi tutarlı (her seferinde aynı yükseklik/süre).

**Telefonda test:** 2-3 dakika aralıksız oyna; hız artıyor mu, FPS düşüyor mu?

**🎨 Paralel:** Hazır model kaynaklarını tara (Kenney, Quaternius, Poly Pizza), Kapalıçarşı'ya uyacak parçaları listele.
