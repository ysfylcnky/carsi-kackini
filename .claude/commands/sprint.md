---
description: Belirtilen sprinti başlatır (örn. /sprint 5)
argument-hint: <sprint-numarası>
---

# Sprint $ARGUMENTS başlıyor

Aşağıdaki adımları sırayla uygula. Her adımın sonucunu kullanıcıya kısa ve tablo halinde göster.

## 1. Bağlamı oku (SADECE bu dosyalar)

| Dosya | Neden |
|---|---|
| `docs/DURUM.md` | Projenin şu anki durumu (sabit boyutlu) |
| `docs/sprintler/sprint-$ARGUMENTS.md` | Bu sprintin görevleri |

- `CLAUDE.md` zaten otomatik yüklü.
- Sprint raporlarını ve diğer sprint dosyalarını **okuma** (token tasarrufu). `docs/SPRINTLER.md` sadece küçük genel tablodur; yalnızca durum satırını güncellemek için aç.
- Görev tasarım/varlık içeriyorsa `docs/TASARIM.md`'nin **sadece ilgili bölümünü** oku.
- Kodda bir şeyi anlamak gerekirse sadece ilgili dosyaları aç, tüm projeyi tarama.

## 2. Ön kontrol

- `$ARGUMENTS` bir sayı değilse veya `docs/sprintler/sprint-$ARGUMENTS.md` yoksa dur ve kullanıcıya sor.
- `git status` → çalışma alanı temiz değilse dur, ne yapılacağını kullanıcıya sor.
- `main` dalında olduğundan emin ol, uzak depo varsa `git pull`.
- `docs/DURUM.md`'de "Aktif sprint" boş değilse dur ve önce `/sprint-bitir` öner.
- "Sıradaki" Sprint $ARGUMENTS değilse kullanıcıya uyar ve devam etmek isteyip istemediğini sor.

## 3. Planı göster ve onay al

Sprint görevlerini (ve DURUM.md'deki devreden görevleri) koda dönük adımlara böl:

| # | Görev | Dokunulacak dosyalar | Telefonda nasıl test edilir |
|---|---|---|---|

Ardından kullanıcıdan onay iste. **Onay gelmeden kod yazma.**

## 4. Sprinti başlat

- `docs/DURUM.md` → "Aktif sprint" satırını `Sprint $ARGUMENTS (başlangıç: YYYY-AA-GG)` yap (sadece o satırı düzenle).
- `docs/SPRINTLER.md` tablosunda Sprint $ARGUMENTS durumunu `🔄 Devam ediyor` yap (sadece o satırı düzenle).
- Commit: `chore(sprint-$ARGUMENTS): sprint başladı`

## 5. Görev görev ilerle

Her görev için:

1. Kodu yaz (CLAUDE.md'deki "basit tut" ve performans kurallarına uy).
2. `npx tsc --noEmit` çalıştır, hata varsa düzelt.
3. Kullanıcıya telefonda neye bakması gerektiğini tek satırla söyle.
4. `docs/sprintler/sprint-$ARGUMENTS.md` içinde görevin kutusunu işaretle (`- [x]`).
5. Küçük bir commit at: `feat(sprint-$ARGUMENTS): ...` (veya uygun tip).

Kurallar:

- Commit mesajına **Co-Authored-By, Claude-Session veya "Generated with Claude Code" ekleme.**
- **Push etme.** Push sadece `/sprint-bitir` ile yapılır.
- Sprint dışı bir istek gelirse yapma; `docs/SPRINTLER.md` en altındaki "Sonraya" tablosuna satır ekle ve kullanıcıya söyle.

## 6. Görevler bitince

Kısa bir tablo ile durumu özetle ve kullanıcıya telefonda test edip `/sprint-bitir` çalıştırmasını hatırlat.
