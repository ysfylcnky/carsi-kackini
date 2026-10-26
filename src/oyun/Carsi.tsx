import { useLoader } from '@react-three/fiber/native';
import { useMemo } from 'react';
import {
  AdditiveBlending,
  BackSide,
  BoxGeometry,
  type BufferGeometry,
  CylinderGeometry,
  DoubleSide,
  Group,
  LOD,
  type Material,
  Mesh,
  MeshBasicMaterial,
  MeshLambertMaterial,
  type MeshStandardMaterial,
  PlaneGeometry,
  RepeatWrapping,
  SRGBColorSpace,
  TextureLoader,
} from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

import { haleDokusu, type ModelAdi, useModeller } from './modeller';
import { CARSI, ISIK, PARCA_UZUNLUGU, ZEMIN_GENISLIGI } from './sabitler';

const { dukkanGen, dukkanYuk, duvarX, kemerBasi } = CARSI;
const TAS = '#E8D9B5'; // dokulardaki beyaz alan da bu renkle dolduruldu, birleşme yeri görünmez

// Soldan sağa: kuyumcu, halıcı, baharatçı, lambacı (konsept görseldeki sıra).
const DUKKAN_DOKULARI = [
  require('../../assets/textures/dukkanlar/dukkan_kuyumcu.jpg'),
  require('../../assets/textures/dukkanlar/dukkan_halici.jpg'),
  require('../../assets/textures/dukkanlar/dukkan_baharatci.jpg'),
  require('../../assets/textures/dukkanlar/dukkan_lambaci.jpg'),
];
const TAVAN_DOKUSU = require('../../assets/textures/tavan_iznik.jpg');
const ZEMIN_DOKUSU = require('../../assets/textures/zemin_tas.jpg');
/* eslint-disable @typescript-eslint/no-require-imports -- Expo kuralı .glb'yi varlık saymıyor */
const DUKKAN_MODELLERI = [
  require('../../assets/models/dukkanlar/dukkan_kuyumcu.glb'),
  require('../../assets/models/dukkanlar/dukkan_halici.glb'),
  require('../../assets/models/dukkanlar/dukkan_baharatci.glb'),
  require('../../assets/models/dukkanlar/dukkan_lambaci.glb'),
];
/* eslint-enable @typescript-eslint/no-require-imports */
const DUKKAN_SAYISI = PARCA_UZUNLUGU / dukkanGen; // bir parçada, her duvarda

// Koridor kemeri: tavanın altında siyah-beyaz taş bloklardan yarım çember.
const KEMER = {
  aralik: 2, // her 2 dükkânda bir, dükkânlar arası sütun hizasında (4,6 m)
  blok: 13, // yarım çemberdeki blok sayısı; tek olunca tepe taşı ortada kalır
  kalinlik: 0.4, // tavandan aşağı taşma (m)
  derinlik: 0.5, // z'de (m)
  renkler: ['#2B2622', '#EDE1C4'],
};
// Dükkân önü süsleri, dükkân sırasına göre (1 = halıcı, 2 = baharatçı): her duvarda her 2 dükkânda 1.
// Uzun kenar duvar boyunca, 3D dükkânın yerdeki tezgâhının hemen önünde; en derini (çuval, 0,92 m)
// bile dış şeridin engel kenarına (x = 2,8) varmaz.
const SUSLER: Partial<Record<number, { model: ModelAdi; olcek: number }>> = {
  1: { model: 'hali', olcek: 1.6 },
  2: { model: 'cuval', olcek: 1 },
};
// Dokudaki duvar lambaları dükkân aralarındaki sütunlarda, 2,9 m yükseklikte; lambacı → kuyumcu
// birleşmesinde lamba yok. Önlerine saydam hale düzlemi konur.
const DUVAR_HALESI = { y: 2.9, boy: 1.1, duvardan: 0.05 };

// Dükkânlar yakında 3D model, uzakta 2D doku (three.js LOD). Sıra DUKKAN_DOKULARI ile aynı.
// Model ölçüleri model biriminde (m): dört modelin de ön yüzü +z, y 0'dan başlar.
//   cepheZ: sütunların ön yüzü; duvar düzlemine oturur, tente ve tezgâh koridora taşar.
//   yerTasma: yerdeki tezgâhın koridora taşması (m, ölçekli); dükkân önü süsü bunun önüne konur.
//   parilti: emissive gücü (doku kendi rengiyle hafif parlar). hale: vitrin içi.
// Lambacı en parlak dükkân: parıltısı ve halesi daha güçlü.
const LOD_MESAFESI = 30; // m; kameraya bundan yakın olan dükkân 3D görünür
const HALE_RENGI = '#FFB040';
const DUKKAN_3D = [
  { cepheZ: 0.27, yerTasma: 0.24, parilti: 0.3, hale: { x: 0.05, y: 1.45, z: -0.3, gen: 1.8, yuk: 1.1, opaklik: 0.6 } },
  { cepheZ: 0.38, yerTasma: 0.43, parilti: 0.3, hale: { x: 0, y: 1.6, z: 0.15, gen: 1.8, yuk: 1.3, opaklik: 0.6 } },
  { cepheZ: 0.72, yerTasma: 0.49, parilti: 0.3, hale: { x: 0, y: 1.7, z: -0.2, gen: 1.8, yuk: 1.2, opaklik: 0.6 } },
  { cepheZ: 0.87, yerTasma: 0.41, parilti: 0.55, hale: { x: 0, y: 1.8, z: -0.6, gen: 2.4, yuk: 2.2, opaklik: 1 } },
];
// Doku karosu tavanda ~2,2 × 2,3 m, zeminde ~2,1 × 2,3 m. Boydaki tekrar tam sayı: parçalar uç uca dikişsiz gelir.
const TAVAN_TEKRAR = { cevre: 6, boy: DUKKAN_SAYISI };
const ZEMIN_TEKRAR = { en: 4, boy: DUKKAN_SAYISI };

// Duvara dik düzlem; sol duvar +x'e, sağ duvar -x'e bakar. Doku aynalanmaz:
// sol duvarda görselin sağı ileriye (-z), sağ duvarda geriye (+z) düşer.
function duvarDuzlemi(gen: number, yuk: number, sol: boolean, y: number, z: number) {
  return new PlaneGeometry(gen, yuk).rotateY(sol ? Math.PI / 2 : -Math.PI / 2).translate(sol ? -duvarX : duvarX, y, z);
}

// 3D dükkân: model sol duvara oturur (ön yüz +x), dükkân yuvasına (2,3 × 4 m) sığacak kadar ölçeklenir:
// genişliği farklı modeller de yan yana boşluksuz, çakışmasız dizilir. Sağ duvarda LOD 180° döner.
// Vitrinde toplamalı (additive) yarı saydam hale: gerçek ışık yok, sadece renk eklenir.
function dukkan3D(kaynak: Mesh, ayar: (typeof DUKKAN_3D)[number]) {
  const doku = (kaynak.material as MeshStandardMaterial).map;
  const malz = new MeshLambertMaterial({ map: doku, emissive: '#FFFFFF', emissiveMap: doku, emissiveIntensity: ayar.parilti, side: DoubleSide });
  const model = new Mesh(kaynak.geometry, malz);
  kaynak.geometry.computeBoundingBox();
  const { min, max } = kaynak.geometry.boundingBox!;
  const yatay = dukkanGen / (max.x - min.x);
  model.scale.set(yatay, dukkanYuk / (max.y - min.y), yatay);
  model.rotation.y = Math.PI / 2; // modelin +z'si duvardan koridora (+x) bakar
  model.position.x = -ayar.cepheZ * yatay;

  const { x, y, z, gen, yuk, opaklik } = ayar.hale;
  const hale = new Mesh(
    new PlaneGeometry(gen, yuk),
    new MeshBasicMaterial({ map: haleDokusu(), color: HALE_RENGI, transparent: true, opacity: opaklik, blending: AdditiveBlending, depthWrite: false, fog: false }),
  );
  hale.position.set(x, y, z);
  model.add(hale);
  return model;
}

// Bir yol parçasının (z: -PARCA_UZUNLUGU/2 … +PARCA_UZUNLUGU/2) çarşı görünümü. Yol her parçaya
// bunun bir kopyasını koyar; kopyalar geometri ve malzemeyi paylaşır. Aynı malzemeli düzlemler tek
// geometride birleştirilir: parça başına az çizim çağrısı.
export function useCarsiParcasi() {
  const dokular = useLoader(TextureLoader, DUKKAN_DOKULARI);
  const [tavanDokusu, zeminDokusu] = useLoader(TextureLoader, [TAVAN_DOKUSU, ZEMIN_DOKUSU]);
  const dukkanGltflari = useLoader(GLTFLoader, DUKKAN_MODELLERI);
  const modeller = useModeller();

  return useMemo(() => {
    const parca = new Group();
    const ekle = (geolar: BufferGeometry[], malz: Material) => parca.add(new Mesh(mergeGeometries(geolar), malz));

    // Dükkânlar: sol duvar oyuncunun geçtiği sırayla 1-2-3-4, sağ duvar görselin
    // soldan sağa okunuşuyla 3-4-1-2. Karşılıklı iki dükkân hiç aynı olmaz.
    // Her dükkân ayrı LOD: yakında 3D model, uzakta 2D doku düzlemi. Sağ duvarda LOD 180° döner
    // (ayna değil): model de düzlem de yola bakar.
    dokular.forEach((doku) => (doku.colorSpace = SRGBColorSpace));
    const dukkanMalzemeleri = dokular.map((doku) => new MeshBasicMaterial({ map: doku }));
    const modeller3D = dukkanGltflari.map((gltf, d) => dukkan3D(gltf.scene.getObjectByProperty('type', 'Mesh') as Mesh, DUKKAN_3D[d]));
    const dukkanDuzlemi = duvarDuzlemi(dukkanGen, dukkanYuk, true, dukkanYuk / 2, 0).translate(duvarX, 0, 0); // LOD'un yerine göre

    for (let i = 0; i < DUKKAN_SAYISI; i++) {
      const solZ = PARCA_UZUNLUGU / 2 - (i + 0.5) * dukkanGen; // yakın uçtan ileriye
      for (const [sol, d, z] of [
        [true, i % 4, solZ],
        [false, (i + 2) % 4, -solZ], // uzak uçtan geriye
      ] as const) {
        const lod = new LOD();
        lod.addLevel(modeller3D[d].clone(), 0);
        lod.addLevel(new Mesh(dukkanDuzlemi, dukkanMalzemeleri[d]), LOD_MESAFESI);
        lod.position.set(sol ? -duvarX : duvarX, 0, z);
        if (!sol) lod.rotation.y = Math.PI;
        parca.add(lod);
      }
    }

    // Dükkân üstü: taş duvar kemer başına kadar.
    const ustYuk = kemerBasi - dukkanYuk;
    ekle(
      [true, false].map((sol) => duvarDuzlemi(PARCA_UZUNLUGU, ustYuk, sol, dukkanYuk + ustYuk / 2, 0)),
      new MeshBasicMaterial({ color: TAS }),
    );

    // Dükkân önü süsleri: sol duvarda modelin ön yüzü (+z) +x'e, sağda -x'e döner.
    for (let i = 0; i < DUKKAN_SAYISI; i++) {
      const solZ = PARCA_UZUNLUGU / 2 - (i + 0.5) * dukkanGen;
      for (const [sol, dukkan, z] of [
        [true, i % 4, solZ],
        [false, (i + 2) % 4, -solZ],
      ] as const) {
        const sus = SUSLER[dukkan];
        if (!sus) continue;
        const model = modeller[sus.model].clone();
        const derinlik = model.geometry.boundingBox!.max.z * 2 * sus.olcek;
        model.scale.setScalar(sus.olcek);
        model.rotation.y = sol ? Math.PI / 2 : -Math.PI / 2;
        model.position.set((sol ? -1 : 1) * (duvarX - DUKKAN_3D[dukkan].yerTasma - derinlik / 2), 0, z);
        parca.add(model);
      }
    }

    // Duvar lambalarının haleleri: dükkân i'nin ileri kenarındaki sütun, dükkân lambacı (3) değilse.
    const haleGeolari: BufferGeometry[] = [];
    for (let i = 0; i < DUKKAN_SAYISI; i++) {
      const { y, boy, duvardan } = DUVAR_HALESI;
      const kenarZ = PARCA_UZUNLUGU / 2 - (i + 1) * dukkanGen;
      if (i % 4 !== 3) haleGeolari.push(duvarDuzlemi(boy, boy, true, y, kenarZ).translate(duvardan, 0, 0));
      if ((i + 2) % 4 !== 3) haleGeolari.push(duvarDuzlemi(boy, boy, false, y, -kenarZ).translate(-duvardan, 0, 0));
    }
    ekle(
      haleGeolari,
      new MeshBasicMaterial({ map: haleDokusu(), color: ISIK.hale.renk, transparent: true, opacity: ISIK.hale.opaklik, depthWrite: false }),
    );

    // Taş zemin.
    zeminDokusu.colorSpace = SRGBColorSpace;
    zeminDokusu.wrapS = zeminDokusu.wrapT = RepeatWrapping;
    zeminDokusu.repeat.set(ZEMIN_TEKRAR.en, ZEMIN_TEKRAR.boy);
    ekle([new PlaneGeometry(ZEMIN_GENISLIGI, PARCA_UZUNLUGU).rotateX(-Math.PI / 2)], new MeshBasicMaterial({ map: zeminDokusu }));

    // Tavan: duvarların üstünden başlayan yarım silindir (tonoz), içi görünür.
    // CylinderGeometry y ekseninde; x'te 90° çevrilince boyu z'ye yatar, açı aralığı üst yarı.
    tavanDokusu.colorSpace = SRGBColorSpace;
    tavanDokusu.wrapS = tavanDokusu.wrapT = RepeatWrapping;
    tavanDokusu.repeat.set(TAVAN_TEKRAR.cevre, TAVAN_TEKRAR.boy);
    ekle(
      [new CylinderGeometry(duvarX, duvarX, PARCA_UZUNLUGU, 16, 1, true, Math.PI / 2, Math.PI).rotateX(Math.PI / 2).translate(0, kemerBasi, 0)],
      new MeshBasicMaterial({ map: tavanDokusu, side: BackSide }),
    );

    // Kemerler: bloklar çember boyunca sırayla iki renge ayrılır, her renk tek geometri.
    const kemerGeolari: BufferGeometry[][] = KEMER.renkler.map(() => []);
    const r = duvarX - KEMER.kalinlik / 2; // blok merkezlerinin yarıçapı
    const blokGen = 2 * duvarX * Math.sin(Math.PI / (2 * KEMER.blok)); // dış kenarda bloklar arası boşluk kalmaz
    for (let i = 0; i < DUKKAN_SAYISI; i += KEMER.aralik) {
      const z = PARCA_UZUNLUGU / 2 - i * dukkanGen;
      for (let b = 0; b < KEMER.blok; b++) {
        const aci = (Math.PI * (b + 0.5)) / KEMER.blok; // sağ duvardan (0) sola (π)
        kemerGeolari[b % 2].push(
          new BoxGeometry(blokGen, KEMER.kalinlik, KEMER.derinlik).rotateZ(aci - Math.PI / 2).translate(r * Math.cos(aci), kemerBasi + r * Math.sin(aci), z),
        );
      }
    }
    KEMER.renkler.forEach((renk, i) => ekle(kemerGeolari[i], new MeshLambertMaterial({ color: renk })));

    return parca;
  }, [dokular, tavanDokusu, zeminDokusu, dukkanGltflari, modeller]);
}
