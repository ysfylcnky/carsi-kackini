# Sprint 8 — Menü, cila, performans, dağıtım

**Hedef:** Teslim edilebilir, sunulabilir oyun.

## Devreden (Sprint 7'den)

- [ ] Esnaf sesleri (çaycının "Abi bi çay iç!"i ✅; Türkçe çarpma tepkileri kayıt bekliyor → Sprint 9): kullanıcının WhatsApp kayıtları. "Abi bi çay iç!" çaycı engeline yaklaşınca bir kez; çarpınca kısa Türkçe tepkiler ("Hoop!", "Ayy!", kadın / erkek) şu anki İngilizce çığlıkların yerine.
- [x] Menü müziğini değiştir (Desert loop ve Fool's Philosophy beğenilmedi; kullanıcı da parça önerebilir).
- [x] İnsan engel modellerini sadeleştir (`npx @gltf-transform/cli simplify`, kullanıcı izni gerekli): çaycı 15,5k, diğerleri ~8k üçgen → toplam ~170k'ya.
- [ ] (→ Sprint 9) Telefonda doğrula: sessiz modda ve kulaklıkla ses düzgün; ayarlar uygulama yeniden açılınca korunuyor.
- [x] expo-doctor: 11 Expo paketinde yama sürümü farkı → `npx expo install --check`.

- [x] Ana menü: arka planda yavaş akan çarşı sahnesi, logo, "Oyna", "Ayarlar", "Nasıl oynanır", rekor.
- [x] Nasıl oynanır ekranı (3-4 kart, kaydırma hareketleri).
- [x] Uygulama ikonu ve açılış ekranı (splash).
- [x] Font: başlık ve gövde fontları (`docs/TASARIM.md`).
- [x] Performans turu: iPhone 60 FPS, 184k üçgen, 162 çizim; modeller ≤ 2,3 MB, dokular 1024 px; insan modelleri sadeleşti.
- [x] Hata avı iPhone'da (uçan halı inişi, oyun sonu sesi, titreşim düzeltildi). Android iptal (kullanıcı kararı).
- [~] ~~EAS preview build → Android APK~~ İptal: oyun yalnızca kullanıcının iPhone'unda Expo Go ile çalışacak (`eas.json` hazır duruyor).
- [~] ~~iPhone build~~ İptal: ücretli Apple hesabı yok, Expo Go yeterli. ~~iPhone: Apple Developer hesabı alındıysa TestFlight / ad hoc build (bkz. `docs/TELEFONDA-CALISTIRMA.md`).~~
- [ ] (→ Sprint 9) README'ye ekran görüntüleri / kısa video. (README metni ✅)
- [ ] (→ Sprint 9) Sunum için 30-60 sn oynanış videosu.

**Bitti sayılır:**
- [x] ~~APK~~ → iPhone'da Expo Go ile oynanıyor (kullanıcı kararı).
- [ ] README, oyunu hiç görmemiş birine projeyi anlatıyor (metin hazır, görseller → Sprint 9).
