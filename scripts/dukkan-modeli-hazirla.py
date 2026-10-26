# Meshy dükkân modelini oyuna hazırlar. Proje kökünden çalıştır:
#   python scripts/dukkan-modeli-hazirla.py kuyumcu  (halici, baharatci, lambaci)
# Girdi:  assets/models/ham/dukkan_<ad>.glb (yedek, git'e girmez)
# Çıktı:  assets/models/dukkanlar/dukkan_<ad>.glb
# Gerekli: Pillow, Node (npx @gltf-transform/cli)
#
# 1. Sadece renk dokusu kalır (normal ve metal/pürüz dokuları çıkar).
# 2. Renk dokusu hafifçe ısıtılır ve parlatılır (sıcak sarı ton).
# 3. gltf-transform: resample + prune + 1024 px + JPEG. Draco / meshopt yok.
import io
import json
import struct
import subprocess
import sys
import tempfile
from pathlib import Path

from PIL import Image, ImageEnhance

PARLAKLIK = 1.08
SICAKLIK = (1.05, 1.02, 0.88)  # R, G, B çarpanları
DOKU_BOYU = 1024


def glb_oku(yol):
    veri = Path(yol).read_bytes()
    json_boy = struct.unpack_from('<I', veri, 12)[0]
    gltf = json.loads(veri[20:20 + json_boy])
    bin_bas = 20 + json_boy + 8
    return gltf, bytearray(veri[bin_bas:bin_bas + struct.unpack_from('<I', veri, 20 + json_boy)[0]])


def glb_yaz(yol, gltf, bin_veri):
    while len(bin_veri) % 4:
        bin_veri += b'\0'
    gltf['buffers'] = [{'byteLength': len(bin_veri)}]
    js = json.dumps(gltf, separators=(',', ':')).encode()
    js += b' ' * (-len(js) % 4)
    toplam = 12 + 8 + len(js) + 8 + len(bin_veri)
    Path(yol).write_bytes(
        struct.pack('<III', 0x46546C67, 2, toplam)
        + struct.pack('<II', len(js), 0x4E4F534A) + js
        + struct.pack('<II', len(bin_veri), 0x004E4942) + bin_veri
    )


def isit(im):
    im = ImageEnhance.Brightness(im.convert('RGB')).enhance(PARLAKLIK)
    kanallar = [k.point(lambda v, c=c: min(255, round(v * c))) for k, c in zip(im.split(), SICAKLIK)]
    return Image.merge('RGB', kanallar)


def main():
    ad = sys.argv[1]
    girdi = Path(f'assets/models/ham/dukkan_{ad}.glb')
    cikti = Path(f'assets/models/dukkanlar/dukkan_{ad}.glb')
    gltf, bin_veri = glb_oku(girdi)

    # Malzemelerden renk dışındaki dokular çıkar; kalan doku sırası prune'da temizlenir.
    for m in gltf['materials']:
        m.pop('normalTexture', None)
        m.pop('occlusionTexture', None)
        pbr = m.setdefault('pbrMetallicRoughness', {})
        pbr.pop('metallicRoughnessTexture', None)
        pbr['metallicFactor'], pbr['roughnessFactor'] = 0, 0.8

        # Renk dokusunu ısıt; yeni PNG bin'in sonuna eklenir, eskisi prune'da düşer.
        resim = gltf['images'][gltf['textures'][pbr['baseColorTexture']['index']]['source']]
        bv = gltf['bufferViews'][resim['bufferView']]
        eski = Image.open(io.BytesIO(bin_veri[bv.get('byteOffset', 0):bv.get('byteOffset', 0) + bv['byteLength']]))
        tampon = io.BytesIO()
        isit(eski).save(tampon, 'PNG')
        bin_veri += b'\0' * (-len(bin_veri) % 4)
        gltf['bufferViews'].append({'buffer': 0, 'byteOffset': len(bin_veri), 'byteLength': len(tampon.getvalue())})
        bin_veri += tampon.getvalue()
        resim['bufferView'], resim['mimeType'] = len(gltf['bufferViews']) - 1, 'image/png'

    with tempfile.TemporaryDirectory() as gecici:
        ara = Path(gecici) / 'ara.glb'
        glb_yaz(ara, gltf, bin_veri)
        cli = 'npx -y @gltf-transform/cli@4'
        for komut in [
            f'resample "{ara}" "{ara}"',
            f'prune "{ara}" "{ara}"',
            f'resize "{ara}" "{ara}" --width {DOKU_BOYU} --height {DOKU_BOYU}',
            f'jpeg "{ara}" "{cikti}" --formats "*"',
        ]:
            subprocess.run(f'{cli} {komut}', shell=True, check=True)
    print(f'{cikti}: {cikti.stat().st_size / 1e6:.2f} MB')


if __name__ == '__main__':
    main()
