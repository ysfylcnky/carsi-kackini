"""Oyun müziğini döngüye hazırlar: girişteki tiz sesi ve sondaki sönüşü keser, döngü noktasını
ritme oturtur, başa yumuşak geçiş (crossfade) koyar.

Kullanım: python scripts/muzik-dongu.py <kaynak.mp3> assets/music/oyun.mp3   (numpy, soundfile)
Döngü: çıkış [bas, bas+L) aralığıdır. İlk GECIS saniyesi, kaynağın [bas+L, bas+L+GECIS) kısmıyla
karıştırılır: çalar sondan başa dönünce müzik kesintisiz devam ediyormuş gibi duyulur.
"""
import sys

import numpy as np
import soundfile as sf

BAS = 4.97  # sn; girişteki tiz ses 1,2–4,4 sn arasında, müzik 4,99 sn'deki vuruşla başlar
SON_SINIR = 108.5  # sn; parça 109 sn'den sonra sönüyor
GECIS = 1.5  # sn

kaynak, cikis = sys.argv[1], sys.argv[2]
v, sr = sf.read(kaynak, dtype='float32')
m = v.mean(axis=1)

# Başlangıçtaki 8 sn'lik vuruş zarfına en çok benzeyen yeri ara: döngü uzunluğu L.
hop, n = 256, 1024
kare = np.lib.stride_tricks.sliding_window_view(m, n)[::hop]
spek = np.abs(np.fft.rfft(kare * np.hanning(n), axis=1))
zarf = np.maximum(0, np.diff(np.log1p(spek), axis=0)).sum(axis=1)
fps = sr / hop
b = int(BAS * fps)
ornek = zarf[b:b + int(8 * fps)]
ornek = (ornek - ornek.mean()) / ornek.std()
en_iyi, en_L = -1e9, 0
for i in range(int((BAS + 80) * fps), int((SON_SINIR - GECIS) * fps)):
    p = zarf[i:i + len(ornek)]
    puan = (ornek * (p - p.mean()) / (p.std() + 1e-9)).mean()
    if puan > en_iyi:
        en_iyi, en_L = puan, i - b
L = int(en_L * hop)

# Örnek düzeyinde ince ayar: ±15 ms içinde dalga biçimi en iyi örtüşen kayma.
bs, k = int(BAS * sr), int(0.015 * sr)
pencere = m[bs:bs + int(0.1 * sr)]
puanlar = [np.dot(pencere, m[bs + L + d:bs + L + d + len(pencere)]) for d in range(-k, k)]
L += int(np.argmax(puanlar)) - k
print(f'döngü uzunluğu {L / sr:.3f} sn, benzerlik {en_iyi:.2f}')

g = int(GECIS * sr)
dongu = v[bs:bs + L].copy()
kuyruk = v[bs + L:bs + L + g]
t = np.linspace(0, 1, g)[:, None]
dongu[:g] = dongu[:g] * np.sqrt(t) + kuyruk * np.sqrt(1 - t)  # eşit güçte geçiş
sf.write(cikis, dongu, sr, format='MP3')
print(cikis, 'yazıldı')
