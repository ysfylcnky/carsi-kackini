# Sprint 3 — Engeller, çarpışma, oyun bitti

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
