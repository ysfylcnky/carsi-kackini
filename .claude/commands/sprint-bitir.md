---
description: Aktif sprinti bitirir — kontroller, telefon testi, rapor, tag ve GitHub'a push
---

# Sprint bitiriliyor

Aşağıdaki adımları sırayla uygula. Bir adım başarısız olursa **push etmeden** dur ve kullanıcıya sor.

## 1. Aktif sprinti bul

- `docs/DURUM.md` → "Aktif sprint" satırından numarayı al → **N**.
- Boşsa dur ve kullanıcıya hangi sprintin bittiğini sor.
- Sadece `docs/DURUM.md` ve `docs/sprintler/sprint-N.md` dosyalarını oku. Eski raporları okuma.

## 2. Otomatik kontroller

Hepsini çalıştır ve sonucu tablo olarak göster:

| Kontrol | Komut |
|---|---|
| Tip kontrolü | `npx tsc --noEmit` |
| Lint | `npx expo lint` |
| Proje sağlığı | `npx expo-doctor` |
| Commit edilmemiş değişiklik | `git status --short` |
| Sprint görevleri | `docs/sprintler/sprint-N.md` kutuları |
| "Bitti sayılır" maddeleri | Aynı dosyadaki kriterler tek tek |

- Hata varsa düzeltmeyi öner; kullanıcı onaylarsa düzelt ve `fix(sprint-N): ...` commit'i at.
- Bitmemiş görev varsa kullanıcıya sor: bitirelim mi, yoksa sonraki sprinte mi devredelim?

## 3. Telefon testi (manuel)

`sprint-N.md` içindeki "Telefonda test" maddelerini kullanıcıya göster (iPhone + Android). Kullanıcı **"test ettim"** demeden devam etme. Sorun bildirirse düzelt ve tekrar sor.

## 4. Commit imza kontrolü

```bash
git log --format=%B origin/main..HEAD | grep -inE "co-authored-by|claude-session|generated with"
```

(Uzak depo henüz yoksa tüm geçmişe bak.)

- Çıktı boş olmalı. Değilse **push etme**; hangi commit'lerde olduğunu göster ve kullanıcının onayıyla push edilmemiş commit mesajlarını temizle.

## 5. Dokümanları güncelle

**a) Arşiv raporu** → `docs/sprint-raporlari/sprint-N.md` (sonradan hiçbir komut okumaz, kısa tut):

```markdown
# Sprint N Raporu — <sprint adı>
| Tarih | başlangıç → bitiş | Durum | ✅ / ⚠️ kısmen |

## Yapılanlar
| Görev | Not |

## Devredenler
| Görev | Neden |

## Kontrol sonuçları
| tsc | lint | expo-doctor | iPhone | Android |

## Öğrendiklerim / zorlandığım yerler
- ...

## Commit'ler
(git log --oneline sprint-(N-1)..HEAD çıktısı)
```

**b) `docs/DURUM.md`'yi BAŞTAN YAZ** (sonuna ekleme yapma!):

- Aynı başlıkları koru, toplam **~50 satırı geçmesin**.
- "Oyunda şu an neler çalışıyor": en fazla 8 madde. Yeni özellikleri eski maddelerle **birleştirerek** yaz (örn. "Hareket: 3 şerit, zıplama, eğilme").
- "Önemli teknik kararlar": en fazla 8 madde, sadece sonraki sprintlerde lazım olacaklar. Eskimiş kararı sil.
- "Devreden görevler": sadece şu an açık olanlar.
- "Bilinen hatalar": en fazla 5, çözülenleri sil.
- Üstteki tablo: Son tamamlanan = N, Aktif = —, Sıradaki = N+1, tarih.

**c) Diğerleri:**

- `docs/SPRINTLER.md` tablosunda Sprint N → `✅ Tamamlandı (bitiş: YYYY-AA-GG)` (sadece o satır).
- Bitmeyen görevleri `docs/sprintler/sprint-(N+1).md` başına "Devreden" başlığıyla taşı.

Commit: `docs(sprint-N): sprint raporu ve durum güncellendi`

## 6. Tag ve push

```bash
git tag -a sprint-N -m "Sprint N tamamlandı"
git push origin main --follow-tags
```

- `origin` tanımlı değilse dur ve kullanıcıya GitHub repo adresini sor.

## 7. Özet

Kısa tablo: commit sayısı, tamamlanan / devreden görev sayısı, kontrol sonuçları, sıradaki komut (`/sprint N+1`).
