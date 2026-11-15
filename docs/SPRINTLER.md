# Sprint Planı — Çarşı Kaçkını

Her sprint yaklaşık **1 hafta**. Başlatmak için `/sprint N`, bitirmek için `/sprint-bitir`.
Her sprintin görevleri kendi dosyasında: `docs/sprintler/sprint-N.md`

| Sprint | Ad | Tahmini tarih | Durum |
|---|---|---|---|
| 0 | Planlama ve repo | 20 Eki | ✅ Tamamlandı (bitiş: 2026-10-20) |
| 1 | İskelet: küp karakter, 3 şerit | 21 – 27 Eki | ✅ Tamamlandı (bitiş: 2026-10-21) |
| 2 | Sonsuz yol, zıplama, eğilme | 28 Eki – 3 Kas | ✅ Tamamlandı (bitiş: 2026-10-21) |
| 3 | Engeller, çarpışma, oyun bitti | 4 – 10 Kas | ✅ Tamamlandı (bitiş: 2026-10-21) |
| 4 | Altın, skor, rekor, kovalayan mantığı | 11 – 17 Kas | ✅ Tamamlandı (bitiş: 2026-10-21) |
| 5 | Kapalıçarşı sahnesi (görsel kimlik) | 18 – 24 Kas | ✅ Tamamlandı (bitiş: 2026-10-27) |
| 6 | Karakterler ve animasyonlar | 25 Kas – 1 Ara | ✅ Tamamlandı (bitiş: 2026-10-28) |
| 7 | Güçlendirmeler, ses, titreşim | 2 – 8 Ara | ✅ Tamamlandı (bitiş: 2026-10-29) |
| 8 | Menü, cila, performans, dağıtım | 9 – 15 Ara | ✅ Tamamlandı (bitiş: 2026-11-16) |
| 9 | Teslim hazırlığı: sesler, yüzler, dükkân geçişi | 16 – 22 Ara | ⏳ Bekliyor |

> Teslim tarihi daha erkense Sprint 7 ve 8 birleştirilir; "Kesilebilir" görevler çıkarılır.

**Altın kural:** Önce **küplerle** oynanabilir oyun (Sprint 1-4), sonra **güzellik** (Sprint 5-8). Tasarım işleri paralelde erkenden başlar.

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
| three'yi 0.186+ sürümüne yükselt (0.186'daki `process.emitWarning` RN'de çöküyor; R3F/three düzeltince) | 1 |
| Lamba gergi çubuğu düz siyah çubuk gibi sırıtıyor; süslü dövme demir tasarımı (model ya da kodda kıvrımlı uçlar) | 5 |
