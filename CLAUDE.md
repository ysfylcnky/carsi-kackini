# Çarşı Kaçkını — Claude Code kuralları

Kapalıçarşı temalı sonsuz koşu oyunu (Expo + React Three Fiber). Mobile Application Development dersi final projesi. Hoca düzenli commit geçmişine ve dersi anlamaya bakıyor.

## Çalışma şekli

| Kural | Ayrıntı |
|---|---|
| Sprint dışına çıkma | Sadece aktif sprintin görevlerini yap (`docs/sprintler/sprint-N.md`). Yeni fikir gelirse `docs/SPRINTLER.md` "Sonraya" tablosuna ekle. |
| Token tasarrufu | İlerleme için sadece `docs/DURUM.md` oku. Eski sprint raporlarını ve diğer sprint dosyalarını açma. |
| Basit tut | Gereksiz soyutlama, fazladan dosya, "ileride lazım olur" kodu yok. En az kodla çalışan çözüm. |
| Yeni paket | Eklemeden önce kullanıcıya sor, neden gerektiğini tek cümleyle söyle. Expo paketlerini `npx expo install` ile kur. |
| Açıklamalar | Kısa tut. Uzun düz metin yerine tablo / madde kullan. |
| Küçük commit | Her görev bitince bir commit. |
| Push | Sadece `/sprint-bitir` push eder. |

## Commit kuralları

- Format: `tip(sprint-N): kısa Türkçe açıklama` → örn. `feat(sprint-2): zıplama ve eğilme eklendi`
- Tipler: `feat`, `fix`, `refactor`, `chore`, `docs`, `style`, `perf`
- **Commit mesajına ASLA şunları ekleme:** `Co-Authored-By`, `Claude-Session`, `Generated with Claude Code` veya Claude'u ortak yazar gösteren herhangi bir satır. Commit'ler yalnızca kullanıcıya ait.

## Teknik kararlar

| Konu | Karar |
|---|---|
| Dil | TypeScript |
| Ekranlar | Expo Router (`app/`) |
| 3D | three + React Three Fiber native + expo-gl |
| Durum | zustand (skor, oyun durumu). Kare başı değişen şeyler (pozisyon, hız) `useRef` içinde. |
| Kontrol | react-native-gesture-handler ile kaydırma |
| Kayıt | AsyncStorage (rekor, ayarlar) |

## Performans kuralları (3D)

- `useFrame` içinde React `setState` çağırma; pozisyonları ref ile değiştir.
- Hareketleri `delta` ile hesapla (kare hızından bağımsız).
- Yol parçaları, engeller ve altınlar **nesne havuzu** ile tekrar kullanılır; oyun sırasında sürekli yeni nesne oluşturma.
- Uzak parçaları sis ile gizle. Gölgeleri kapalı başla, gerekirse tek ışıkta aç.
- Modeller `.glb`, sıkıştırılmış, mümkünse tek doku atlası.

## Klasör yapısı (öneri, ihtiyaç oldukça oluştur)

```
app/            → ekranlar (index = ana menü, oyun, ayarlar)
src/oyun/       → Sahne, Oyuncu, Yol, Engeller, Altinlar, Kovalayan, sabitler, carpisma
src/store/      → zustand store
src/ses/        → ses yöneticisi
src/ui/         → HUD, butonlar, ortak bileşenler
assets/         → models, sounds, music, fonts, images
docs/           → plan, tasarım, raporlar
```

## Varlıklar (asset)

Dışarıdan alınan her model / ses / font için `docs/LISANSLAR.md` tablosuna satır ekle. Lisansı belirsiz dosyayı projeye koyma.
