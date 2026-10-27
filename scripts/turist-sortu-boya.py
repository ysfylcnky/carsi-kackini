# Turistin bej şortunu çini mavisine boyar (zemin taşıyla karışmasın). Proje kökünden çalıştır:
#   python scripts/turist-sortu-boya.py
# Dosya yerinde değişir; tekrar çalıştırmak bir şey değiştirmez (mavi pikseller bej sayılmaz).
# Gerekli: Pillow, numpy
#
# 1. Şort bölgesi: dinlenme duruşunda (T-poz) yüksekliği SORT_Y arasında, gövdeye yakın üçgenler.
# 2. Bu üçgenlerin dokudaki (UV) yeri maske olur.
# 3. Maskede bej tonlu pikseller maviye döner; açık/koyu (kıvrım, cep) farkı korunur.
import io
import json
import struct
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

YOL = Path('assets/models/turist/turist.glb')
SORT_Y = (0.37, 0.77)  # m, model biriminde; altı bacak (ten), üstü gömlek
GOVDE_X = 0.45  # m; T-pozda eller bundan dışarıda
BEJ_TON = (15, 45)  # derece; şortun tonu ~26°
YENI_TON, DOYGUNLUK, KOYULUK = 205, 1.5, 0.7  # çini mavisi; doygunluk ve parlaklık çarpanı


def glb_oku(yol):
    veri = yol.read_bytes()
    json_boy = struct.unpack_from('<I', veri, 12)[0]
    bin_bas = 20 + json_boy + 8
    return json.loads(veri[20:20 + json_boy]), veri[bin_bas:bin_bas + struct.unpack_from('<I', veri, 20 + json_boy)[0]]


def glb_yaz(yol, gltf, gorunumler):
    # Bin her bufferView sırayla, 4 bayta hizalı yeniden dizilerek kurulur.
    bin_veri = bytearray()
    for bv, parca in zip(gltf['bufferViews'], gorunumler):
        bin_veri += b'\0' * (-len(bin_veri) % 4)
        bv['byteOffset'], bv['byteLength'] = len(bin_veri), len(parca)
        bin_veri += parca
    bin_veri += b'\0' * (-len(bin_veri) % 4)
    gltf['buffers'] = [{'byteLength': len(bin_veri)}]
    js = json.dumps(gltf, separators=(',', ':')).encode()
    js += b' ' * (-len(js) % 4)
    yol.write_bytes(
        struct.pack('<III', 0x46546C67, 2, 12 + 8 + len(js) + 8 + len(bin_veri))
        + struct.pack('<II', len(js), 0x4E4F534A) + js
        + struct.pack('<II', len(bin_veri), 0x004E4942) + bin_veri
    )


def oku(gltf, bin_veri, i, tip=np.float32):
    a = gltf['accessors'][i]
    bv = gltf['bufferViews'][a['bufferView']]
    n = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3}[a['type']]
    boy = np.dtype(tip).itemsize
    adim = bv.get('byteStride', boy * n) // boy
    ham = np.frombuffer(bin_veri, tip, (a['count'] - 1) * adim + n, bv.get('byteOffset', 0) + a.get('byteOffset', 0))
    return np.lib.stride_tricks.as_strided(ham, (a['count'], n), (adim * boy, boy)).copy()


def main():
    gltf, bin_veri = glb_oku(YOL)
    gorunumler = [bin_veri[bv.get('byteOffset', 0):bv.get('byteOffset', 0) + bv['byteLength']] for bv in gltf['bufferViews']]
    pr = gltf['meshes'][0]['primitives'][0]
    konum = oku(gltf, bin_veri, pr['attributes']['POSITION'])
    uv = oku(gltf, bin_veri, pr['attributes']['TEXCOORD_0'])
    tip = {5123: np.uint16, 5125: np.uint32}[gltf['accessors'][pr['indices']]['componentType']]
    ucgenler = oku(gltf, bin_veri, pr['indices'], tip).reshape(-1, 3)

    resim = gltf['images'][0]
    doku = Image.open(io.BytesIO(gorunumler[resim['bufferView']])).convert('RGB')
    en, boy = doku.size

    # Şort üçgenlerinin UV'si maskeye çizilir; dikiş boşlukları için biraz genişletilir.
    maske = Image.new('L', doku.size, 0)
    ciz = ImageDraw.Draw(maske)
    k = konum[ucgenler]
    secili = np.all((k[..., 1] > SORT_Y[0]) & (k[..., 1] < SORT_Y[1]) & (np.abs(k[..., 0]) < GOVDE_X), axis=1)
    for u in uv[ucgenler[secili]]:
        ciz.polygon([(x * en, y * boy) for x, y in u], fill=255)
    maske = np.asarray(maske.filter(ImageFilter.MaxFilter(5))) > 0

    hsv = np.asarray(doku.convert('HSV')).astype(np.float32)
    ton = hsv[..., 0] * 360 / 255
    bej = maske & (ton >= BEJ_TON[0]) & (ton <= BEJ_TON[1])
    hsv[..., 0][bej] = YENI_TON * 255 / 360
    hsv[..., 1][bej] = np.minimum(255, hsv[..., 1][bej] * DOYGUNLUK)
    hsv[..., 2][bej] *= KOYULUK
    yeni = Image.fromarray(hsv.astype(np.uint8), 'HSV').convert('RGB')

    tampon = io.BytesIO()
    yeni.save(tampon, 'JPEG', quality=90)
    gorunumler[resim['bufferView']] = tampon.getvalue()
    resim['mimeType'] = 'image/jpeg'
    glb_yaz(YOL, gltf, gorunumler)
    print(f'{secili.sum()} üçgen, {bej.sum()} piksel boyandı: {YOL} ({YOL.stat().st_size / 1e6:.2f} MB)')


if __name__ == '__main__':
    main()
