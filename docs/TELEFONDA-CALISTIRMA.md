# Oyunu Telefonda Çalıştırma Yolları

_Ekim 2026 itibarıyla. Fiyat ve şartları kullanmadan önce resmi sayfalardan kontrol et._

## Özet tablo

| Yol | Android | iPhone | Expo'ya / bilgisayara bağlı mı? | Maliyet |
|---|---|---|---|---|
| **Expo Go** (QR ile) | ✅ | ✅ | Evet, bilgisayarda `npx expo start` açık olmalı | Ücretsiz |
| **Development build** | ✅ | ⚠️ Ücretli Apple hesabı | Uygulama kurulu, kod hâlâ bilgisayardan gelir | Android ücretsiz |
| **Preview / internal build** (EAS) | ✅ APK | ⚠️ Ücretli Apple hesabı + cihaz kaydı | **Hayır, tamamen bağımsız** | Android ücretsiz |
| **TestFlight** | — | ✅ | Hayır | Apple Developer Program (yıllık ~99 $) |
| **App Store** | — | ✅ | Hayır | Apple Developer Program + inceleme |
| **Google Play** | ✅ | — | Hayır | Tek seferlik geliştirici kaydı ücreti; yeni kişisel hesaplarda kapalı test şartı olabilir |
| **Ücretsiz Apple ID + Xcode** | — | ✅ (7 günde bir yeniden kurulum) | Hayır | Ücretsiz ama **Mac gerekir** |

## Önerilen yol

| Aşama | Android | iPhone |
|---|---|---|
| Sprint 1-7 (geliştirme) | Expo Go → gerekirse development build | Expo Go |
| Sprint 8 (teslim) | `eas build --profile preview` → APK'yı telefona kur | Apple Developer hesabı **varsa** ad hoc veya TestFlight; **yoksa** sunumda Expo Go ile göster |

## Android: bağımsız APK (en kolay)

```bash
npm install -g eas-cli
eas login
eas build:configure
```

`eas.json` içinde preview profili:

```json
{
  "build": {
    "preview": {
      "distribution": "internal",
      "android": { "buildType": "apk" }
    }
  }
}
```

```bash
eas build --platform android --profile preview
```

Bitince verilen linki telefonda aç → APK'yı indir → kur. İnternet ve bilgisayar olmadan çalışır.

## iPhone: neden zor?

| Gerçek | Sonuç |
|---|---|
| Apple, gerçek cihaza kurulan her uygulamanın imzalanmasını istiyor | İmza için Apple Developer hesabı gerekiyor |
| EAS ile cihaz build'i ücretli Apple Developer Program üyeliği istiyor | Ücretsiz Apple ID ile EAS'tan iPhone build alınamıyor |
| Ad hoc dağıtımda cihazın UDID'si kaydedilmeli | `eas device:create` ile telefonu kaydet, sonra build al |
| Yeni üyeliklerde yeni kaydedilen cihaz hemen kurulamayabilir | Apple'ın işlemesi 24-72 saat sürebilir → teslimden en az 1 hafta önce dene |
| Ücretsiz yol (Xcode + Apple ID) Mac istiyor | Windows'ta bu yol yok |

**iPhone için ücretli hesap alınırsa:**

```bash
eas device:create          # iPhone'u kaydet (telefonda açılan linkten profil yüklenir)
eas build --platform ios --profile preview
```

veya TestFlight:

```bash
eas build --platform ios --profile production
eas submit --platform ios
```

## Karar noktası

| Soru | Ne zaman karar ver |
|---|---|
| iPhone için Apple Developer Program'a üye olacak mıyım? | En geç Sprint 6 sonunda (cihaz kaydı gecikmesi yüzünden) |
| Google Play'e yüklemek istiyor muyum? | Ders için gerekmiyor; isteğe bağlı |
