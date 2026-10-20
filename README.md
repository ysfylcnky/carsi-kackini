# 🏃 Çarşı Kaçkını

Kapalıçarşı'da geçen, Subway Surfers tarzı sonsuz koşu oyunu. Turistsin, peşinde "Abi bi çay iç, bakmak bedava!" diye koşan halıcı amca var. Yakalanırsan halıyı alıyorsun. 🧞

> İstanbul Üniversitesi YBS — Mobile Application Development dersi final projesi.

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
npx expo start
```

Telefonda bağımsız çalıştırma için: [docs/TELEFONDA-CALISTIRMA.md](docs/TELEFONDA-CALISTIRMA.md)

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
