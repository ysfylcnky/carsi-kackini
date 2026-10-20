---
description: Belirtilen sprinti başlatır (örn. /sprint 5)
argument-hint: <sprint-numarası>
---

# Sprint $ARGUMENTS başlıyor

Aşağıdaki adımları sırayla uygula. Her adımın sonucunu kullanıcıya kısa ve tablo halinde göster.

## 1. Ön kontrol

- `$ARGUMENTS` bir sayı değilse dur ve kullanıcıya hangi sprinti başlatmak istediğini sor.
- `git status` → çalışma alanı temiz değilse dur, ne yapılacağını kullanıcıya sor.
- `main` dalında olduğundan emin ol, uzak depo varsa `git pull`.
- `docs/SPRINTLER.md` içinde başka bir sprint "🔄 Devam ediyor" durumundaysa dur ve önce `/sprint-bitir` çalıştırılmasını öner.
- Bir önceki sprint "✅ Tamamlandı" değilse kullanıcıya uyar ve devam etmek isteyip istemediğini sor.

## 2. Bağlamı oku

- `CLAUDE.md` (kurallar)
- `docs/SPRINTLER.md` → **Sprint $ARGUMENTS** bölümü ve önceki sprintten devreden görevler
- Varsa `docs/sprint-raporlari/` içindeki son rapor
- Sprintte tasarım/varlık işi varsa `docs/TASARIM.md`

## 3. Planı göster ve onay al

Sprint görevlerini koda dönük adımlara böl ve şu tabloyu göster:

| # | Görev | Dokunulacak dosyalar | Telefonda nasıl test edilir |
|---|---|---|---|

Ardından kullanıcıdan onay iste. **Onay gelmeden kod yazma.**

## 4. Sprinti başlat

- `docs/SPRINTLER.md` içinde Sprint $ARGUMENTS durumunu `🔄 Devam ediyor (başlangıç: YYYY-AA-GG)` yap.
- Commit: `chore(sprint-$ARGUMENTS): sprint başladı`

## 5. Görev görev ilerle

Her görev için:

1. Kodu yaz (CLAUDE.md'deki "basit tut" ve performans kurallarına uy).
2. `npx tsc --noEmit` çalıştır, hata varsa düzelt.
3. Kullanıcıya telefonda neye bakması gerektiğini tek satırla söyle.
4. `docs/SPRINTLER.md` içinde görevin kutusunu işaretle (`- [x]`).
5. Küçük bir commit at: `feat(sprint-$ARGUMENTS): ...` (veya uygun tip).

Kurallar:

- Commit mesajına **Co-Authored-By, Claude-Session veya "Generated with Claude Code" ekleme.**
- **Push etme.** Push sadece `/sprint-bitir` ile yapılır.
- Sprint dışı bir istek gelirse yapma; `docs/SPRINTLER.md` en altındaki "Sonraya" listesine ekle ve kullanıcıya söyle.

## 6. Görevler bitince

Kısa bir tablo ile durumu özetle ve kullanıcıya telefonda test edip `/sprint-bitir` çalıştırmasını hatırlat.
