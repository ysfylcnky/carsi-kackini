# Sprint 5 — Kapalıçarşı sahnesi

**Hedef:** Küpler gidiyor, çarşı geliyor.

| Varlık | Kaynak |
|---|---|
| Dükkân cepheleri | `docs/konsept/dukkanlar.png` → 4 parça doku |
| Zemin, kemerli tavan, kemerler, altın sikke | Kodda basit geometri |
| Baharat çuvalı, halı rulosu, sarkan lamba grubu, lokum kutusu, uçan halı, nazar | Meshy (1-3 bin üçgen) |
| Çaycı, hamal, turist grubu | Meshy (5-10 bin üçgen) |
| Karakterler (turist, halıcı amca) | **Sprint 6** (iskeletli, animasyonlu) |

- [ ] Model hattı: Meshy → Blender (gerekirse sadeleştir) → `.glb` → sıkıştırma (gltf-transform) → `assets/models/`.
- [ ] Dükkân dokuları: `dukkanlar.png` 4 parçaya bölünsün, yan duvarlara giydirilsin (varyasyonla tekrar hissini kır).
- [ ] Yol parçası (kodda): taş zemin + siyah-beyaz çizgili kemerler + İznik desenli kemerli tavan dokusu.
- [ ] Engel kutularının yerine Meshy modelleri: halı rulosu, baharat çuvalı (zıpla), sarkan lamba grubu (eğil), çaycı, hamal, turist grubu (şerit kapatan).
- [ ] Güçlendirme modelleri: uçan halı, lokum kutusu, nazar (henüz mekanik yoksa sadece model hazır dursun).
- [ ] Altın sikke (kodda): dönen, parlayan.
- [ ] Atmosfer: sıcak turuncu sis, kendi ışığını veren (emissive) lambalar + hale sprite'ı, pişirilmiş (baked) ışık. Gerçek bloom yok.
- [ ] Performans ölçümü: düşük-orta bir Android'de FPS'e bak, gerekirse model sadeleştir.
- [ ] Her yeni varlık `docs/LISANSLAR.md`'ye yazılsın (Meshy modelleri dahil).

**Bitti sayılır:**
- [ ] Ekran görüntüsü alınca "bu Kapalıçarşı" deniyor.
- [ ] Orta seviye Android'de akıcı (hedef ~60 FPS, en az 30).

**Telefonda test:** Aynı telefonda Sprint 4 ile FPS karşılaştır.
