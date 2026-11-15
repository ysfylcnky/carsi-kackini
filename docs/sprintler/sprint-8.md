# Sprint 8 — Menü, cila, performans, dağıtım

**Hedef:** Teslim edilebilir, sunulabilir oyun.

## Devreden (Sprint 7'den)

- [ ] Esnaf sesleri: kullanıcının WhatsApp kayıtları. "Abi bi çay iç!" çaycı engeline yaklaşınca bir kez; çarpınca kısa Türkçe tepkiler ("Hoop!", "Ayy!", kadın / erkek) şu anki İngilizce çığlıkların yerine.
- [ ] Menü müziğini değiştir (Desert loop ve Fool's Philosophy beğenilmedi; kullanıcı da parça önerebilir).
- [ ] İnsan engel modellerini sadeleştir (`npx @gltf-transform/cli simplify`, kullanıcı izni gerekli): çaycı 15,5k, diğerleri ~8k üçgen → toplam ~170k'ya.
- [ ] Telefonda doğrula: sessiz modda ve kulaklıkla ses düzgün; ayarlar uygulama yeniden açılınca korunuyor.
- [ ] expo-doctor: 11 Expo paketinde yama sürümü farkı → `npx expo install --check`.

- [x] Ana menü: arka planda yavaş akan çarşı sahnesi, logo, "Oyna", "Ayarlar", "Nasıl oynanır", rekor.
- [x] Nasıl oynanır ekranı (3-4 kart, kaydırma hareketleri).
- [ ] Uygulama ikonu ve açılış ekranı (splash).
- [x] Font: başlık ve gövde fontları (`docs/TASARIM.md`).
- [ ] Performans turu: bellek, FPS, açılış süresi, model boyutları.
- [ ] Hata avı: 20 oyun iPhone + 20 oyun Android.
- [ ] EAS preview build → Android APK (telefonda Expo'suz çalışıyor).
- [ ] iPhone: Apple Developer hesabı alındıysa TestFlight / ad hoc build (bkz. `docs/TELEFONDA-CALISTIRMA.md`).
- [ ] README'ye ekran görüntüleri / kısa video.
- [ ] Sunum için 30-60 sn oynanış videosu.

**Bitti sayılır:**
- [ ] APK, Expo veya bilgisayar olmadan telefonda açılıp oynanıyor.
- [ ] README, oyunu hiç görmemiş birine projeyi anlatıyor.
