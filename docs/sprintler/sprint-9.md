# Sprint 9 — Teslim hazırlığı: sesler, yüzler, dükkân geçişi

**Hedef:** Sunuma hazır oyun: Türkçe sesler, arkadaşların yüzleriyle karakterler, göze batmayan çarşı.

## Devreden (Sprint 8'den)

- [ ] Türkçe çarpma tepkileri: kullanıcının kayıtları (`assets/sounds/kayitlar/`), karakter başına ayrı. Liste: `oyuncu_yakalandi` (uzun "Aaaah!", oyun sonu — şu anki 0,3 sn çığlık yetersiz), `cayci_carpma` ("Hoop! Bardaklar!"), `hamal_carpma` ("Varda be!"), `erkek_hoop` / `erkek_oha` / `erkek_dikkat`, `kadin_ayy` / `kadin_telefon`.
- [ ] Telefonda doğrula: sessiz modda ve kulaklıkla ses düzgün; ayarlar uygulama yeniden açılınca korunuyor.
- [ ] README'ye ekran görüntüleri (`docs/ekran/`) ve oynanış videosu bağlantısı.
- [ ] Sunum için 30-60 sn oynanış videosu.

## Yeni

- [ ] Dükkânların uzakta 2D'den yakında 3D'ye "pat" diye geçmesi (LOD) çok göze batıyor → düzelt (ör. uzak dokuyu 3D modelin kendi görüntüsünden üret / yumuşak geçiş / daha uzakta geçiş + performans ölçümü).
- [ ] Engel karakterlerinde (turistler vb.) arkadaşların yüzleri: Meshy AI ile nasıl yapılır araştır (fotoğraftan model / doku düzenleme), bir karakterle dene, rig ve animasyonları koru, `LISANSLAR.md` + arkadaşlardan izin.

**Bitti sayılır:**
- [ ] Oyun iPhone'da (Expo Go) baştan sona Türkçe seslerle oynanıyor, dükkân geçişi göze batmıyor.
- [ ] README görselli; sunum videosu hazır.
