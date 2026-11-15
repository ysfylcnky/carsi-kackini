"""Tavan kemerleri için ahşap doku üretir: assets/textures/ahsap.jpg

Damarlar yatay (u yönü = kemer boyunca), doku yatayda kesintisiz tekrar eder.
Çalıştırma (numpy + Pillow gerekir):  python scripts/ahsap-dokusu.py
"""

from pathlib import Path

import numpy as np
from PIL import Image

KOK = Path(__file__).resolve().parent.parent
EN, BOY = 512, 128
KOYU, ACIK = np.array([150, 98, 52]), np.array([236, 196, 140])  # açık meşe tonları


def main():
    rng = np.random.default_rng(7)
    x = np.arange(EN)[None, :] / EN  # 0..1, yatayda periyodik terimler tam sayı frekanslı
    y = np.arange(BOY)[:, None] / BOY
    # Halkalar: neredeyse düz, hafifçe kıvrılan yatay şeritler.
    bukulme = 0.025 * np.sin(2 * np.pi * (1 * x) + 1.3) + 0.012 * np.sin(2 * np.pi * (3 * x + y))
    halka = np.sin(2 * np.pi * (y * 4 + bukulme * 2))
    # İnce lifler: her satıra rastgele ton (yatayda uzun, yavaş değişen); ahşabın asıl dokusu bunlar.
    satir = rng.normal(0, 1, BOY)
    lif = satir[:, None] * (0.75 + 0.25 * np.sin(2 * np.pi * (2 * x) + satir[:, None] * 3))
    t = np.clip(0.55 + 0.26 * halka + 0.14 * lif, 0, 1)[..., None]
    renk = KOYU + (ACIK - KOYU) * t
    Image.fromarray(renk.astype(np.uint8), "RGB").save(KOK / "assets/textures/ahsap.jpg", quality=88)
    print("ahsap.jpg üretildi")


if __name__ == "__main__":
    main()
