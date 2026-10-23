# Proje Durumu

> Yeni oturumda Claude'un okuduğu **tek ilerleme dosyası.**
> Her `/sprint-bitir` sonunda **baştan yazılır, sonuna eklenmez.** En fazla ~50 satır.
> Eski ayrıntılar `docs/sprint-raporlari/` içinde arşivde durur, komutlar onları okumaz.

| | |
|---|---|
| Son tamamlanan sprint | 4 — Altın, skor, rekor, kovalayan mantığı |
| Aktif sprint | Sprint 5 (başlangıç: 2026-10-23) |
| Sıradaki | Sprint 5 — Kapalıçarşı sahnesi (görsel kimlik) |
| Son güncelleme | 2026-10-21 |

## Oyunda şu an neler çalışıyor (en fazla 8 madde)

- Ekranlar: geçici menü (rekor + toplam altın, "Oyna") → oyun; ⏸/"Devam" perdesi; "Yakalandın!" perdesi (skor, mesafe, altın, rekor, "Yeni rekor!", Tekrar oyna, Ana menü).
- Sahne: zemin, ışık, sis (20–70 m), küp oyuncu; kamera arkadan, x'te yumuşak takip. Yol 8 × 16 m parça havuzu (sonsuz).
- Hız 10 → 25 m/sn (~100 sn); hareket: 3 şerit, zıplama (2 m / 0.7 sn), eğilme, havada aşağı → hızlı iniş.
- Engeller: alçak / lamba / tam boy; 24 kutuluk havuz, 70 m'de doğar (ilk satır 30 m'de); zorlukla sıklık ve sayı artar.
- Altınlar: 30'luk havuz; boş şeride 5'li sıra ya da alçak engel üstünde zıplama yayı.
- Skor = metre + altın × 10; HUD sol üstte skor, altın, rekor geçilince "Yeni rekor!".
- Çarpışma: önden → oyun biter. Yandan sürtünme → geri seker, %20 yavaşlar, sendeler, halıcı (yeşil kutu) 5 sn arkada; bu sürede ikinci sürtünme → yakalandın.
- Kayıt: rekor ve toplam altın AsyncStorage'da (`kayit` anahtarı), açılışta `_layout`'ta yüklenir.

## Önemli teknik kararlar (en fazla 8 madde)

- **Expo SDK 57'de kal:** telefondaki Expo Go 58'i açmıyor. Paketleri `npx expo install` ile kur.
- **three `~0.185.1`'de sabit:** 0.186 RN'de açılışta çöküyor (`process.emitWarning`).
- Ayar sayıları `src/oyun/sabitler.ts`'te; zorlukla değişenler `{ ilk, son }` + `zorlukla(d, hiz)`.
- zustand (`src/store/oyun.ts`): durum, son oyun sonuçları, rekor, toplam altın. Sonuçları yalnızca `bitir(mesafe, altin)` yazar (ikinci çağrı yok sayılır). `useFrame`'de `getState().durum` okunur.
- Kare başı değişenler ref'te: `girdi` (`serit/zipla/egil`), `kosu` (`hiz/mesafe/altin/kovalama`, `yeniKosu()` ile sıfırlanır). HUD `kosu`'yu 100 ms'de bir okur. `src/oyun/` için `react-hooks/immutability` kapalı.
- Tekrar oyna: ref'ler sıfırlanır, Sahne'deki `<group key={tur}>` oyun nesnelerini yeniden kurar (Canvas kalır).
- Havuzlar: gizli mesh boş sayılır; engel boyutu `scale`'de. Engeller satır üretince `altinKoy` ref'i ile Altinlar'a dizi koydurur. Sürtünülen engel `userData.surtuldu` ile işaretlenir.
- Kaydırma: `Gesture.Pan()` + `onUpdate`; dokunuş başına bir hareket, eşik (40 pt) geçilince yön seçilir, eşitlikte yatay.

## Devreden görevler

- Yok

## Bilinen hatalar / dikkat (en fazla 5 madde)

- Android'de sistem geri hareketi ekran kenarından çalışır; kaydırmalar ortadan başlamalı.
- Uygulama arka plana gidince otomatik duraklatma yok.
- Halıcı peşindeyken ekranın altında sadece üst kısmı görünüyor (`KOVALAYAN.yakinZ`).
