"""Uygulama ikonu, Android uyarlanır ikon katmanları, açılış (splash) logosu ve favicon üretir.

Tasarım: kırmızı zemin, altın çerçeveli İznik mavisi sivri kemer, içinde Cinzel Decorative "Ç".
Çalıştırma (Pillow gerekir):  python scripts/ikon-uret.py
"""

import math
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

KOK = Path(__file__).resolve().parent.parent
CIKTI = KOK / "assets" / "images"
FONT = KOK / "node_modules/@expo-google-fonts/cinzel-decorative/700Bold/CinzelDecorative_700Bold.ttf"

KIRMIZI, KOYU_KIRMIZI = (168, 50, 45), (110, 30, 26)
MAVI, KOYU_MAVI = (31, 111, 168), (18, 62, 102)
ALTIN, KREM = (227, 178, 60), (243, 230, 200)
KAT = 4  # yumuşak kenar için 4 kat büyük çizilip küçültülür


def kemer(cx, alt, gen, yuk):
    """Sivri (Osmanlı) kemer çokgeni: dik yanlar + tepede buluşan iki yay."""
    r = gen * 0.8
    sol = cx - gen / 2
    tepe = math.sqrt(r * r - (r - gen / 2) ** 2)  # yayların yükselişi
    omuz = alt - (yuk - tepe)  # yayların başladığı yükseklik
    a_bit = math.acos((cx - (sol + r)) / r)  # tepedeki açı
    sol_yay = [(sol + r + r * math.cos(math.pi - t), omuz - r * math.sin(math.pi - t))
               for t in [i / 40 * (math.pi - a_bit) for i in range(41)]]
    sag_yay = [(2 * cx - x, y) for x, y in reversed(sol_yay)]
    return [(sol, alt)] + sol_yay + sag_yay + [(cx + gen / 2, alt)]


def logo(boyut, zemin=True, tek_renk=None):
    """Kare tuval: isteğe bağlı kırmızı zemin + kemer + Ç. tek_renk verilirse her şey o renkte (siluet)."""
    b = boyut * KAT
    im = Image.new("RGBA", (b, b), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    if zemin:  # ortası açık, kenarları koyu kırmızı
        for i in range(b // 2, 0, -KAT):
            t = i / (b / 2)
            renk = tuple(int(KIRMIZI[k] * (1 - t * 0.55) + KOYU_KIRMIZI[k] * t * 0.55) for k in range(3))
            d.ellipse([b / 2 - i * 1.45, b / 2 - i * 1.45, b / 2 + i * 1.45, b / 2 + i * 1.45], fill=renk)
    cx, gen, yuk, alt = b / 2, b * 0.56, b * 0.72, b * 0.86
    cerceve = b * 0.035
    d.polygon(kemer(cx, alt + cerceve, gen + 2 * cerceve, yuk + 2 * cerceve), fill=tek_renk or ALTIN)
    if tek_renk is None:
        d.polygon(kemer(cx, alt, gen, yuk), fill=KOYU_MAVI)
        d.polygon(kemer(cx, alt, gen * 0.84, yuk * 0.9), fill=MAVI)
    font = ImageFont.truetype(str(FONT), int(b * 0.42))
    harf = "Ç"
    x0, y0, x1, y1 = d.textbbox((0, 0), harf, font=font)
    konum = (cx - (x0 + x1) / 2, alt - yuk * 0.47 - (y0 + y1) / 2)
    if tek_renk is None:
        d.text((konum[0], konum[1] + b * 0.012), harf, font=font, fill=(0, 0, 0, 110))  # gölge
        d.text(konum, harf, font=font, fill=KREM)
    else:  # siluette harf kemerden oyulur
        d.text(konum, harf, font=font, fill=(0, 0, 0, 0))
    return im.resize((boyut, boyut), Image.LANCZOS)


def ortala(im, boyut, oran):
    """Görseli boyut×boyut saydam tuvalin ortasına oran kadar küçültüp koyar (Android güvenli alanı)."""
    tuval = Image.new("RGBA", (boyut, boyut), (0, 0, 0, 0))
    k = int(boyut * oran)
    tuval.paste(im.resize((k, k), Image.LANCZOS), ((boyut - k) // 2, (boyut - k) // 2))
    return tuval


def main():
    logo(1024).save(CIKTI / "icon.png")
    logo(48).save(CIKTI / "favicon.png")
    # Android: zemin ayrı katman, ön katman ortadaki %66'lık güvenli alanda.
    Image.new("RGBA", (512, 512), KIRMIZI + (255,)).save(CIKTI / "android-icon-background.png")
    ortala(logo(512, zemin=False), 512, 0.66).save(CIKTI / "android-icon-foreground.png")
    ortala(logo(432, zemin=False, tek_renk=(255, 255, 255)), 432, 0.66).save(CIKTI / "android-icon-monochrome.png")
    # Açılış ekranı: zeminsiz logo, arka plan rengi app.json'da.
    logo(512, zemin=False).save(CIKTI / "splash-icon.png")
    print("ikonlar üretildi:", CIKTI)


if __name__ == "__main__":
    main()
