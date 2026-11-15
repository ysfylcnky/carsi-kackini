"""Kodla sentezlenen ses efektleri: altın "tıng"ı ve oyun sonu "yanma" ezgisi.

Kullanım: python scripts/ses-uret.py   (numpy ve soundfile gerekir)
Çıktı: assets/sounds/altin.wav, yanma.wav (mono, 44,1 kHz, 16 bit)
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


def tel(frekans, sure, rng):
    """Telli çalgı (ud / saz) tınısı: Karplus-Strong. Gürültü dolu gecikme hattı ortalanarak söner."""
    n = int(SR / frekans)
    hat = rng.uniform(-1, 1, n)
    v = np.empty(int(sure * SR))
    for i in range(len(v)):
        v[i] = hat[i % n]
        hat[i % n] = 0.996 * 0.5 * (hat[i % n] + hat[(i + 1) % n])
    return v


def dum(sure):
    """Darbuka "düm"ü: hızla perdesi düşen alçak ton."""
    t = np.arange(int(sure * SR)) / SR
    frekans = 70 + 90 * np.exp(-t / 0.03)
    return np.sin(2 * np.pi * np.cumsum(frekans) / SR) * np.exp(-t / 0.18)


def yanma():
    """Yakalanınca: Hicaz'da inen dört nota (Re, Do#, Si♭, La), son nota uzun ve tremololu; sonda düm."""
    rng = np.random.default_rng(3)
    notalar = [(587.3, 0.16), (554.4, 0.16), (466.2, 0.2), (440.0, 1.3)]
    v = np.zeros(int(2.2 * SR))
    bas = 0
    for i, (f, aralik) in enumerate(notalar):
        if i < 3:
            parca = tel(f, 0.6, rng)
        else:  # son nota: art arda hafif vuruşlar (mızrapla tremolo), giderek söner
            parca = np.zeros(int(1.6 * SR))
            for k in range(12):
                b = int(k * 0.09 * SR)
                vurus = tel(f, 1.6 - k * 0.09, rng)[: len(parca) - b]
                parca[b:b + len(vurus)] += vurus * (0.85 ** k)
        b = int(bas * SR)
        v[b:b + len(parca)] += parca[: len(v) - b]
        bas += aralik
    d = dum(0.6) * 2.2
    b = int(0.52 * SR)
    v[b:b + len(d)] += d
    v *= np.minimum(1, (len(v) - np.arange(len(v))) / (0.3 * SR))  # sonda yumuşak bitiş
    return v


if __name__ == '__main__':
    yaz('altin', altin())
    yaz('yanma', yanma())
    print('altin.wav, yanma.wav yazıldı')
