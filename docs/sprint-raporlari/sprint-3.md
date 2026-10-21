# Sprint 3 Raporu — Engeller, çarpışma, oyun bitti

| Tarih | 2026-10-21 → 2026-10-21 | Durum | ✅ |
|---|---|---|---|

## Yapılanlar

| Görev | Not |
|---|---|
| 3 engel tipi | Renkli kutular: alçak (zıpla), sarkan lamba (eğil), tam boy (şerit değiştir); boyutlar `sabitler.ts`'te |
| Engel havuzu | 24 kutu, tek geometri; tip değişince sadece malzeme ve ölçek değişir |
| Satır üretici | 1–3 engel; üç şeridin üçü birden tam boy olamaz |
| AABB çarpışma | `carpisma.ts`; oyuncu kutusu yanlardan 15 cm, üst/alttan 5 cm küçük; z'de karedeki yol da sayılıyor (düşük FPS'te içinden geçmiyor) |
| Oyun bitti ekranı | Mesafe, "Tekrar oyna" (sahne içi `key` ile sıfırlama), "Ana menü" (`router.back()`) |
| Zorluk | Satır aralığı 1.6 → 0.9 sn, 2./3. engel olasılığı hızla artar |
| Ek: havada eğilme | Havada aşağı kaydırınca hızlı iniş + eğilme (kullanıcı testinden geldi) |
| Ek: expo yamaları | expo-doctor için `expo`, `expo-router`, `@expo/ui` yama sürümü güncellendi (SDK 57'de) |
| 🎨 Model kararı | Hazır CC0 karakterle başla, sonra değiştirilebilir (`TASARIM.md`) |

## Devredenler

| Görev | Neden |
|---|---|
| — | — |

## Kontrol sonuçları

| tsc | lint | expo-doctor | iPhone | Android |
|---|---|---|---|---|
| ✅ | ✅ | ✅ 21/21 (yama sonrası) | ✅ | ✅ |

## Öğrendiklerim / zorlandığım yerler

- AABB'de küçültmeyi iki kutuya birden uygulayınca lambanın alt kenarı yükseliyor, ayakta durunca altından geçilebiliyordu. Bu yüzden küçültmeyi sadece oyuncunun kutusuna uyguladım.
- Engeller yüksek hızda bir karede 2.5 m'ye kadar gidebiliyor. Bu yüzden z kontrolüne engelin o karede kat ettiği yolu da kattım.
- Satır aralığı en az 0.9 sn: zıplayıp inmeye (0.7 sn) ve iki şerit kaymaya yetiyor, böylece imkânsız dizi çıkmıyor.
- TS 5.5 `every((t) => t === 'tam')` ifadesini tip daraltıcı (predicate) olarak çıkardı; kontrolü `some` ile yazdım.

## Commit'ler

```
6d7a699 fix(sprint-3): expo yama sürümleri güncellendi
11bcb16 fix(sprint-3): havada aşağı kaydırınca hızlı iniş eğilerek bitiyor
8da237d docs(sprint-3): karakter modeli kaynak kararı yazıldı
a156e58 feat(sprint-3): hız arttıkça engel sıklığı artıyor
52c3a25 feat(sprint-3): oyun bitti ekranı, tekrar oyna ve ana menü eklendi
ed5580d feat(sprint-3): AABB çarpışma kontrolü eklendi
a6d114a feat(sprint-3): engel satırı üretici, en az bir geçilebilir şerit garanti
dc4d66f feat(sprint-3): 3 engel tipi ve engel havuzu eklendi
a0e92ea chore(sprint-3): sprint başladı
```
