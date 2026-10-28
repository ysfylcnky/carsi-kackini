"""Kodla sentezlenen ses efekti: altın "tıng"ı.

Kullanım: python scripts/ses-uret.py   (numpy ve soundfile gerekir)
Çıktı: assets/sounds/altin.wav (mono, 44,1 kHz, 16 bit)
"""
import os

import numpy as np
import soundfile as sf

SR = 44100
HEDEF = os.path.join(os.path.dirname(__file__), '..', 'assets', 'sounds')


def yaz(ad, v):
    v = v / np.abs(v).max() * 0.9  # tepe -1 dB
    sf.write(os.path.join(HEDEF, ad + '.wav'), v.astype('float32'), SR, subtype='PCM_16')


def ton(frekans, sure, sonme):
    """Hızlı sönen çan benzeri ton: temel + iki üst harmonik (ince, metalik)."""
    t = np.arange(int(sure * SR)) / SR
    zarf = np.exp(-t / sonme) * np.minimum(1, t / 0.002)  # 2 ms yumuşak başlangıç (tık olmasın)
    return zarf * (np.sin(2 * np.pi * frekans * t) + 0.35 * np.sin(2 * np.pi * 2.76 * frekans * t)
                   + 0.15 * np.sin(2 * np.pi * 5.4 * frekans * t))


def altin():
    """Klasik iki notalı altın sesi: kısa Si, ardından uzun Mi (B6 → E7)."""
    birinci = ton(1976, 0.07, 0.05)
    ikinci = ton(2637, 0.30, 0.09)
    v = np.zeros(len(birinci) + len(ikinci))
    v[:len(birinci)] += birinci
    v[len(birinci):] += ikinci
    return v


if __name__ == '__main__':
    yaz('altin', altin())
    print('altin.wav yazıldı')
