# Sprint 4 — Altın, skor, rekor, kovalayan mantığı

**Hedef:** Oynamak için sebep: puan, rekor ve peşindeki halıcı.

- [x] Altınlar: düz sıra ve zıplama yayı şeklinde diziler; toplanınca kaybolsun.
- [x] Skor = mesafe + altın; ekranda HUD (skor, altın sayısı).
- [x] Rekor ve toplam altın AsyncStorage'a kaydedilsin.
- [x] **Kovalayan mantığı:** yandan sürtünme (tam çarpma değil) → oyuncu sendeler, halıcı amca (şimdilik kutu) yaklaşır; birkaç saniye içinde ikinci sürtünme → yakalandın. Süre geçerse halıcı geride kalır.
- [ ] Oyun bitti ekranında "Yeni rekor!" gösterimi.
- [ ] Hız / engel / altın değerlerini tek dosyada topla (`src/oyun/sabitler.ts`) ve dengele.

**Bitti sayılır:**
- [ ] Uygulama kapatılıp açılınca rekor duruyor.
- [ ] Sendeleme + yakalanma mekaniği anlaşılır.

**Telefonda test:** Arkadaşına oynat, hiçbir şey anlatma; ne anlamadığını not et.

**🎨 Paralel:** Ses listesini (`docs/TASARIM.md`) çıkar; esnaf seslerini ("Abi bi çay iç!", "Bakmak bedava!") kendin/arkadaşlarınla kaydet.
