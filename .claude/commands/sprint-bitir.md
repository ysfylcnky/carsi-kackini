---
description: Aktif sprinti bitirir — kontroller, telefon testi, rapor, tag ve GitHub'a push
---

# Sprint bitiriliyor

Aşağıdaki adımları sırayla uygula. Bir adım başarısız olursa **push etmeden** dur ve kullanıcıya sor.

## 1. Aktif sprinti bul

- `docs/SPRINTLER.md` içinde "🔄 Devam ediyor" olan sprinti bul → numarası **N**.
- Yoksa dur ve kullanıcıya hangi sprintin bittiğini sor.

## 2. Otomatik kontroller

Hepsini çalıştır ve sonucu tablo olarak göster:

| Kontrol | Komut |
|---|---|
| Tip kontrolü | `npx tsc --noEmit` |
| Lint | `npx expo lint` |
| Proje sağlığı | `npx expo-doctor` |
| Commit edilmemiş değişiklik | `git status --short` |
| Sprint görevleri | `docs/SPRINTLER.md` içindeki Sprint N kutuları |
| "Bitti sayılır" maddeleri | Sprint N bölümündeki kriterler tek tek |

- Hata varsa düzeltmeyi öner; kullanıcı onaylarsa düzelt ve `fix(sprint-N): ...` commit'i at.
- Bitmemiş görev varsa kullanıcıya sor: bitirelim mi, yoksa bir sonraki sprinte mi devredelim?

## 3. Telefon testi (manuel)

Sprint N'in "Telefonda test" listesini kullanıcıya göster (iPhone + Android). Kullanıcı **"test ettim"** demeden devam etme. Sorun bildirirse düzelt ve tekrar sor.

## 4. Commit imza kontrolü

```bash
git log --format=%B origin/main..HEAD | grep -inE "co-authored-by|claude-session|generated with"
```

(Uzak depo henüz yoksa `origin/main..HEAD` yerine tüm geçmişe bak.)

- Çıktı boş olmalı. Değilse **push etme**; hangi commit'lerde olduğunu göster ve kullanıcının onayıyla push edilmemiş commit mesajlarını temizle.

## 5. Dokümanları güncelle

- `docs/SPRINTLER.md`:
  - Sprint N durumu → `✅ Tamamlandı (bitiş: YYYY-AA-GG)`
  - Bitmeyen görevleri sonraki sprinte "Devreden" notuyla taşı.
- `docs/sprint-raporlari/sprint-N.md` dosyasını oluştur:

```markdown
# Sprint N Raporu — <sprint adı>

| | |
|---|---|
| Tarih | başlangıç → bitiş |
| Durum | ✅ / ⚠️ kısmen |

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

- Commit: `docs(sprint-N): sprint raporu ve plan güncellendi`

## 6. Tag ve push

```bash
git tag -a sprint-N -m "Sprint N tamamlandı"
git push origin main --follow-tags
```

- Uzak depo (`origin`) tanımlı değilse dur ve kullanıcıya GitHub repo adresini sor.

## 7. Özet

Kısa bir tablo: commit sayısı, tamamlanan / devreden görev sayısı, kontrol sonuçları ve sıradaki sprintin adı (`/sprint N+1`).
