# Konsept görsellerden oyun dokularını üretir. Proje kökünden çalıştır:
#   python scripts/dokulari-hazirla.py
# Gerekli: Pillow (pip install pillow)
from pathlib import Path

from PIL import Image, ImageDraw

KONSEPT = Path('docs/konsept')
CIKTI = Path('assets/textures')
TAS = (0xE8, 0xD9, 0xB5)  # beyaz arka plan bu taş rengiyle doldurulur

# Soldan sağa 4 dükkân, sütun ortalarından kesilir. En sol ve en sağ sütun
# yarıya kırpılır (34 / 1642): 4. ve 1. dükkân yan yana gelince sütun normal kalınlıkta.
DUKKANLAR = [('kuyumcu', 34, 420), ('halici', 420, 830), ('baharatci', 830, 1240), ('lambaci', 1240, 1642)]
UST, ALT = 100, 825  # yatay kesim
DUKKAN_BOYU = (512, 1024)
KARISIM = 8  # px; 4 → 1 birleşme yerinde kenarların karıştırıldığı genişlik


def beyazi_doldur(im):
    # Kenardan başlayıp birbirine bağlı beyaz alanı doldurur; resmin içindeki beyazlar (sarımsak vb.) kalır.
    w, h = im.size
    for xy in [(0, 0), (w - 1, 0), (0, h - 1), (w - 1, h - 1), (w // 2, 0), (w // 2, h - 1)]:
        if sum(im.getpixel(xy)) > 700:
            ImageDraw.floodfill(im, xy, TAS, thresh=40)


def kenarlari_karistir(sol, sag):
    # sol dükkânın sağ kenarı ile sag dükkânın sol kenarını ortak bir sütuna doğru yumuşatır.
    w, h = sol.size
    a, b = sol.load(), sag.load()
    for y in range(h):
        orta = tuple((p + q) // 2 for p, q in zip(a[w - 1, y], b[0, y]))
        for k in range(KARISIM):
            t = 1 - k / KARISIM  # kenarda tam ortak renk, içeri doğru azalır
            a[w - 1 - k, y] = tuple(round(p * (1 - t) + o * t) for p, o in zip(a[w - 1 - k, y], orta))
            b[k, y] = tuple(round(p * (1 - t) + o * t) for p, o in zip(b[k, y], orta))


def main():
    (CIKTI / 'dukkanlar').mkdir(parents=True, exist_ok=True)

    kaynak = Image.open(KONSEPT / 'dukkanlar.png').convert('RGB')
    beyazi_doldur(kaynak)
    dukkanlar = [kaynak.crop((x0, UST, x1, ALT)).resize(DUKKAN_BOYU, Image.LANCZOS) for _, x0, x1 in DUKKANLAR]
    kenarlari_karistir(dukkanlar[3], dukkanlar[0])
    for (ad, _, _), im in zip(DUKKANLAR, dukkanlar):
        im.save(CIKTI / 'dukkanlar' / f'dukkan_{ad}.jpg', quality=85)

    for ad in ['tavan_iznik', 'zemin_tas']:
        Image.open(KONSEPT / f'{ad}.png').convert('RGB').resize((1024, 1024), Image.LANCZOS).save(CIKTI / f'{ad}.jpg', quality=85)

    # Önizleme: üstte kesim çizgileri, altta sol duvar sırası (1-2-3-4-1) ile birleşme yerleri.
    on = kaynak.copy()
    ciz = ImageDraw.Draw(on)
    for _, x0, x1 in DUKKANLAR:
        ciz.rectangle((x0, UST, x1, ALT), outline='red', width=3)
    sira = dukkanlar + dukkanlar[:1]
    seri = Image.new('RGB', (DUKKAN_BOYU[0] * len(sira), DUKKAN_BOYU[1]))
    for i, im in enumerate(sira):
        seri.paste(im, (i * DUKKAN_BOYU[0], 0))
    seri = seri.resize((on.width, round(seri.height * on.width / seri.width)))
    onizleme = Image.new('RGB', (on.width, on.height + seri.height), 'white')
    onizleme.paste(on, (0, 0))
    onizleme.paste(seri, (0, on.height))
    onizleme.save(KONSEPT / 'kesim-onizleme.png')
    print('Dokular hazır:', CIKTI)


main()
