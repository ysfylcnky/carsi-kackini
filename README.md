<p align="center"><img src="assets/images/icon.png" width="128" alt="Çarşı Kaçkını ikonu" /></p>

# 🏃 Çarşı Kaçkını

Kapalıçarşı'da geçen, Subway Surfers tarzı sonsuz koşu oyunu. Turistsin, peşinde "Abi bi çay iç, bakmak bedava!" diye koşan halıcı amca var. Yakalanırsan halıyı alıyorsun. 🧞

> İstanbul Üniversitesi YBS — Mobile Application Development dersi final projesi.

## Ekran görüntüleri

<!-- docs/ekran/ klasörüne menu.png, oyun.png, ucan-hali.png, yakalandi.png eklenince aşağıdaki satırın yorumunu kaldır. -->
<!-- <p align="center"><img src="docs/ekran/menu.png" width="200" /> <img src="docs/ekran/oyun.png" width="200" /> <img src="docs/ekran/ucan-hali.png" width="200" /> <img src="docs/ekran/yakalandi.png" width="200" /></p> -->

> 🎬 Oynanış videosu: *(bağlantı eklenecek)*

## Nasıl oynanır

| Hareket | Ne olur |
|---|---|
| ⬅️ ➡️ Sola / sağa kaydır | Üç şerit arasında geç |
| ⬆️ Yukarı kaydır | Çuval ve halıların üstünden zıpla |
| ⬇️ Aşağı kaydır | Lambaların altından kay; havadayken hızlı iniş |

- Yol gittikçe hızlanır (10 → 25 m/sn). **Skor = metre + altın × 10.**
- Bir engele **yandan sürtünürsen** halıcı 5 saniye peşine düşer. O sırada bir daha çarparsan ya da **önden çarparsan** yakalanırsın: "Halıyı aldın! 🧞"
- Rekor, toplam altın ve ayarlar (müzik, efekt, titreşim) telefonda saklanır.

## Oyun

| Öğe | Karşılığı |
|---|---|
| Kontrol | Sağa/sola kaydır → şerit değiştir, yukarı → zıpla, aşağı → eğil |
| Toplanan | Kuyumculardan dökülen altınlar 🪙 |
| Engeller | Halı rulosu, baharat çuvalı, sarkan lambalar, çaycı, hamal, turist grubu |
| Güçlendirmeler | 🧞 Uçan halı · 🍬 Lokum (mıknatıs) · 🧿 Nazar boncuğu (kalkan) |
| Kovalayan | Halıcı amca |

## Teknoloji

| Katman | Araç |
|---|---|
| Uygulama | Expo (React Native) + Expo Router + TypeScript |
| 3D | three.js + React Three Fiber (native) + expo-gl |
| Kontrol | react-native-gesture-handler |
| Durum | zustand |
| Ses / titreşim | expo-audio, expo-haptics |
| Kayıt | AsyncStorage |
| Derleme | EAS Build |

## Çalıştırma

```bash
npm install
npx expo start      # Expo Go ile QR kodu okut
```

Bağımsız Android APK:

```bash
npx eas-cli login
npx eas-cli build --platform android --profile preview
```

Telefonda bağımsız çalıştırma için: [docs/TELEFONDA-CALISTIRMA.md](docs/TELEFONDA-CALISTIRMA.md)

## Kaynaklar

Müzik: "Mystery Bazaar" (menü) ve "Desert City" (oyun), Kevin MacLeod ([incompetech.com](https://incompetech.com)), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Tüm model, ses ve fontlar: [docs/LISANSLAR.md](docs/LISANSLAR.md)

## Teknik notlar

| Konu | Çözüm |
|---|---|
| 60 FPS | Kare başı değişen her şey (`useFrame` + `useRef`), React durumuna yalnızca skor / oyun durumu yazılır |
| Sonsuz yol | Yol parçaları, engeller ve altınlar **nesne havuzu**: oyun sırasında yeni nesne oluşturulmaz |
| Çarşı | Yakın dükkânlar 3D, uzakları 2D doku (LOD); uzak kısım sisle gizlenir; ışıksız malzemeler |
| Karakterler | Meshy ile üretilmiş, Mixamo kemik adlı iskeletli `.glb` modeller; her insanın kendi animasyon karıştırıcısı |
| Ses | Tek giriş noktası `olay('ad')`; müzik oyun durumunu izler, hızla birlikte hızlanır |

```
app/        ekranlar: index (menü), oyun, ayarlar, nasil
src/oyun/   Sahne, Yol, Carsi, Oyuncu, Engeller, Altinlar, Guclendirmeler, Kovalayan, sabitler, carpisma
src/store/  zustand: oyun durumu, rekor, ayarlar
src/ses/    ses ve titreşim yöneticisi
src/ui/     HUD, fontlar
scripts/    doku, ses, ikon üreten yardımcı Python betikleri
```

## Geliştirme süreci

Proje sprint sprint ilerliyor. Plan ve durum: [docs/SPRINTLER.md](docs/SPRINTLER.md)

| Komut (Claude Code) | Ne yapar |
|---|---|
| `/sprint 3` | 3. sprinti başlatır: planı okur, görevleri çıkarır, onayla kodlamaya başlar |
| `/sprint-bitir` | Aktif sprinti kapatır: kontroller, telefon testi, rapor, tag, GitHub'a push |

| Doküman | İçerik |
|---|---|
| [docs/DURUM.md](docs/DURUM.md) | Projenin şu anki durumu (sabit boyutlu, her sprint sonunda yeniden yazılır) |
| [docs/SPRINTLER.md](docs/SPRINTLER.md) | Sprint genel tablosu |
| [docs/sprintler/](docs/sprintler/) | Her sprintin görevleri ayrı dosyada |
| [docs/TASARIM.md](docs/TASARIM.md) | Sanat yönü, karakterler, sahne, ekranlar, sesler, kaynaklar |
| [docs/TELEFONDA-CALISTIRMA.md](docs/TELEFONDA-CALISTIRMA.md) | Expo Go, development build, APK, TestFlight, App Store yolları |
| [docs/LISANSLAR.md](docs/LISANSLAR.md) | Kullanılan model, ses, font lisansları |
| [docs/sprint-raporlari/](docs/sprint-raporlari/) | Her sprintin sonu raporu |
