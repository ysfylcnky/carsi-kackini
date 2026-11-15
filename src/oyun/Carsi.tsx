import { useLoader, useThree } from '@react-three/fiber/native';
import { useMemo } from 'react';
import {
  AdditiveBlending,
  BackSide,
  BoxGeometry,
  type BufferGeometry,
  CylinderGeometry,
  DoubleSide,
  ExtrudeGeometry,
  Group,
  LOD,
  type Material,
  Mesh,
  MeshBasicMaterial,
  MeshLambertMaterial,
  type MeshStandardMaterial,
  PlaneGeometry,
  RepeatWrapping,
  Shape,
  SRGBColorSpace,
  TextureLoader,
} from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

import { haleDokusu, modelleriOnYukle, useModeller } from './modeller';
import { CARSI, ISIK, PARCA_UZUNLUGU, ZEMIN_GENISLIGI } from './sabitler';

const { dukkanGen, dukkanYuk, duvarX, kemerBasi } = CARSI;
const TAS_TONU = '#D6C6A4'; // dükkân üstü taş duvar: zemin dokusu bu renkle hafif koyulaşır, zeminden ayrılır

// Soldan sağa: kuyumcu, halıcı, baharatçı, lambacı (konsept görseldeki sıra).
const DUKKAN_DOKULARI = [
  require('../../assets/textures/dukkanlar/dukkan_kuyumcu.jpg'),
  require('../../assets/textures/dukkanlar/dukkan_halici.jpg'),
  require('../../assets/textures/dukkanlar/dukkan_baharatci.jpg'),
  require('../../assets/textures/dukkanlar/dukkan_lambaci.jpg'),
];
const TAVAN_DOKUSU = require('../../assets/textures/tavan_iznik.jpg');
const ZEMIN_DOKUSU = require('../../assets/textures/zemin_tas.jpg');
const AHSAP_DOKUSU = require('../../assets/textures/ahsap.jpg');
/* eslint-disable @typescript-eslint/no-require-imports -- Expo kuralı .glb'yi varlık saymıyor */
const DUKKAN_MODELLERI = [
  require('../../assets/models/dukkanlar/dukkan_kuyumcu.glb'),
  require('../../assets/models/dukkanlar/dukkan_halici.glb'),
  require('../../assets/models/dukkanlar/dukkan_baharatci.glb'),
  require('../../assets/models/dukkanlar/dukkan_lambaci.glb'),
];
/* eslint-enable @typescript-eslint/no-require-imports */
const DUKKAN_SAYISI = PARCA_UZUNLUGU / dukkanGen; // bir parçada, her duvarda

// Koridor kemeri: tavanın altında ahşap yarım çember. Halka dilimlerinden kurulur: dilimler yan yana
// tam oturur, birbirine girmez; dış kenar tavana gömülü. Çakışan yüz yok, titreme yok.
// Ahşap damarları kemer boyunca uzanır (doku u = yay uzunluğu).
const KEMER = {
  aralik: 4, // her 4 dükkânda bir, dükkânlar arası sütun hizasında (9,2 m)
  blok: 13, // yarım çemberdeki dilim sayısı (yayın pürüzsüzlüğü)
  kalinlik: 0.4, // tavandan aşağı taşma (m)
  gomme: 0.2, // tavanın içine giren kısım (m)
  derinlik: 0.5, // z'de (m)
  dokuBoyu: 2.5, // ahşap dokusunun bir tekrarı kemer boyunca (m)
  dokuEni: 0.6, // ve kalınlık / derinlik yönünde (m)
  kiris: { yuk: 0.28, der: 0.48 }, // kemerlerin oturduğu kiriş: yükseklik, duvardan çıkma (m); kemerden 8 cm taşar
  pervaz: { yuk: 0.16, der: 0.2 }, // dükkân üstündeki çıta (m)
  konsol: { cikma: 0.62, yuk: 0.32, derinlik: 0.6 }, // kemer altında kirişi taşıyan konsol (m)
};
// Doku koordinatlarını konumdan yeniden yazar: parçalar aynı kurala uyunca doku birleşim yerinde kesintisiz.
function uvYaz(geo: BufferGeometry, uvBul: (x: number, y: number, z: number) => [number, number]) {
  const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) geo.attributes.uv.setXY(i, ...uvBul(p.getX(i), p.getY(i), p.getZ(i)));
  return geo;
}
// Kemerler duvar boyunca uzanan ahşap kirişe oturur; her kemerin altında kirişi taşıyan konsol var.
// Dükkânların üst kenarında ince ahşap pervaz: aradaki taş duvar iki çıta arasında panel gibi durur.
const kutu = (en: number, yuk: number, der: number, x: number, y: number) =>
  new BoxGeometry(en, yuk, der).toNonIndexed().translate(x, y, 0);
const IKI_YAN = [1, -1];
// Parça başına kirişler (boydan boya). Damar z boyunca; tekrar sayısı tam: parçalar uç uca dikişsiz.
function duvarKirisleri() {
  const { kiris, pervaz, dokuBoyu, dokuEni } = KEMER;
  const tekrar = PARCA_UZUNLUGU / Math.round(PARCA_UZUNLUGU / dokuBoyu);
  return IKI_YAN.flatMap((yon) =>
    [
      kutu(kiris.der, kiris.yuk, PARCA_UZUNLUGU, yon * (duvarX - kiris.der / 2), kemerBasi - kiris.yuk / 2),
      kutu(pervaz.der, pervaz.yuk, PARCA_UZUNLUGU, yon * (duvarX - pervaz.der / 2), dukkanYuk + pervaz.yuk / 2),
    ].map((g) => uvYaz(g, (x, y, z) => [z / tekrar, (Math.abs(x) + y) / dokuEni])),
  );
}
// Kemer başına iki konsol (kirişin altında). Damar dikey.
function kemerKonsollari() {
  const { kiris, konsol, dokuBoyu, dokuEni } = KEMER;
  return IKI_YAN.map((yon) =>
    uvYaz(
      kutu(konsol.cikma, konsol.yuk, konsol.derinlik, yon * (duvarX - konsol.cikma / 2), kemerBasi - kiris.yuk - konsol.yuk / 2),
      (x, y, z) => [y / dokuBoyu, (Math.abs(x) + z) / dokuEni],
    ),
  );
}
// Merkezi kemer çemberinin merkezi; a0 → a1 açı aralığında (0 = sağ duvar) halka dilimi.
function kemerBlogu(a0: number, a1: number) {
  const ic = duvarX - KEMER.kalinlik;
  const dis = duvarX + KEMER.gomme;
  const sekil = new Shape();
  sekil.absarc(0, 0, dis, a0, a1, false);
  sekil.absarc(0, 0, ic, a1, a0, true);
  const geo = new ExtrudeGeometry(sekil, { depth: KEMER.derinlik, bevelEnabled: false, curveSegments: 2 }).translate(0, 0, -KEMER.derinlik / 2);
  // u yay boyunca (damar kemeri izler), v yarıçap + derinlik (ön yüzde biri, iç yüzde diğeri değişir).
  return uvYaz(geo, (x, y, z) => [
    (Math.atan2(y, x) * duvarX) / KEMER.dokuBoyu,
    (Math.hypot(x, y) - ic + z + KEMER.derinlik / 2) / KEMER.dokuEni,
  ]);
}
// Dükkân önü süsleri: her duvarda parça başına (8 dükkân) 1 tane, karşılıklı gelmez.
// i = parçadaki dükkân sırası; sol 1 = halıcı, sağ 4 = baharatçı ((4 + 2) % 4).
// Uzun kenar duvar boyunca, 3D dükkânın yerdeki tezgâhının hemen önünde; en derini (çuval, 0,92 m)
// bile dış şeridin engel kenarına (x = 2,8) varmaz.
const SUS_MODELLERI = ['hali', 'cuval'] as const;
// Açılışta hepsi birlikte yüklenmeye başlar; yoksa useCarsiParcasi'ndaki yüklemeler sırayla bekler.
useLoader.preload(TextureLoader, DUKKAN_DOKULARI);
useLoader.preload(TextureLoader, [TAVAN_DOKUSU, ZEMIN_DOKUSU, AHSAP_DOKUSU]);
useLoader.preload(GLTFLoader, DUKKAN_MODELLERI);
modelleriOnYukle(SUS_MODELLERI);
const SUSLER: { sol: boolean; i: number; model: (typeof SUS_MODELLERI)[number]; olcek: number }[] = [
  { sol: true, i: 1, model: 'hali', olcek: 1.6 },
  { sol: false, i: 4, model: 'cuval', olcek: 1 },
];
// Dokudaki duvar lambaları dükkân aralarındaki sütunlarda, 2,9 m yükseklikte; lambacı → kuyumcu
// birleşmesinde lamba yok. Önlerine saydam hale düzlemi konur.
const DUVAR_HALESI = { y: 2.9, boy: 1.1, duvardan: 0.05 };

// Dükkânlar yakında 3D model, uzakta 2D doku (three.js LOD). Sıra DUKKAN_DOKULARI ile aynı.
// Model ölçüleri model biriminde (m): dört modelin de ön yüzü +z, y 0'dan başlar.
//   cepheZ: sütunların ön yüzü; duvar düzlemine oturur, tente ve tezgâh koridora taşar.
//   yerTasma: yerdeki tezgâhın koridora taşması (m, ölçekli); dükkân önü süsü bunun önüne konur.
//   parilti: emissive gücü (doku kendi rengiyle hafif parlar). hale: vitrin içi.
// Lambacı en parlak dükkân: parıltısı ve halesi daha güçlü.
// m; bundan yakın dükkân 3D. Uzattıkça üçgen artar (dükkân başı ~4,5k; 32 m'de ekranda ~130k;
// Meshy modelleri sadeleştirilemiyor, doku parçaları kenarları kilitliyor). Geçiş göze batıyor:
// SPRINTLER.md "Sonraya".
const LOD_MESAFESI = 32;
const HALE_RENGI = '#FFB040';
const DUKKAN_3D = [
  { cepheZ: 0.27, yerTasma: 0.24, parilti: 0.3, hale: { x: 0.05, y: 1.45, z: -0.3, gen: 1.8, yuk: 1.1, opaklik: 0.6 } },
  { cepheZ: 0.38, yerTasma: 0.43, parilti: 0.3, hale: { x: 0, y: 1.6, z: 0.15, gen: 1.8, yuk: 1.3, opaklik: 0.6 } },
  { cepheZ: 0.72, yerTasma: 0.49, parilti: 0.3, hale: { x: 0, y: 1.7, z: -0.2, gen: 1.8, yuk: 1.2, opaklik: 0.6 } },
  { cepheZ: 0.87, yerTasma: 0.41, parilti: 0.55, hale: { x: 0, y: 1.8, z: -0.6, gen: 2.4, yuk: 2.2, opaklik: 1 } },
];
// Doku karosu tavanda ~4,4 × 4,6 m (desen alttan okunsun), zeminde ~2,1 × 2,3 m.
// Boydaki tekrar tam sayı: parçalar uç uca dikişsiz gelir.
const TAVAN_TEKRAR = { cevre: 3, boy: DUKKAN_SAYISI / 2 };
const ZEMIN_TEKRAR = { en: 4, boy: DUKKAN_SAYISI };

// Duvara dik düzlem; sol duvar +x'e, sağ duvar -x'e bakar. Doku aynalanmaz:
// sol duvarda görselin sağı ileriye (-z), sağ duvarda geriye (+z) düşer.
function duvarDuzlemi(gen: number, yuk: number, sol: boolean, y: number, z: number) {
  return new PlaneGeometry(gen, yuk).rotateY(sol ? Math.PI / 2 : -Math.PI / 2).translate(sol ? -duvarX : duvarX, y, z);
}

// Doku tekrarını geometriye işler: aynı dokuyu farklı tekrarla kullanan yüzeyler için.
function uvOlcekle(geo: PlaneGeometry, u: number, v: number) {
  const uv = geo.attributes.uv;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * u, uv.getY(i) * v);
  return geo;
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
  const [tavanDokusu, zeminDokusu, ahsapDokusu] = useLoader(TextureLoader, [TAVAN_DOKUSU, ZEMIN_DOKUSU, AHSAP_DOKUSU]);
  const dukkanGltflari = useLoader(GLTFLoader, DUKKAN_MODELLERI);
  const modeller = useModeller(SUS_MODELLERI);
  const anisotropi = useThree((s) => Math.min(8, s.gl.capabilities.getMaxAnisotropy()));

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

    // Dükkân üstü: taş duvar kemer başına kadar. Zemin dokusunun kendisi taş örgü olur;
    // karo ~2,3 m, boydaki tekrar tam sayı: parçalar uç uca dikişsiz.
    // Doku kopyalanmaz (clone telefonda siyah çıkıyor, zemini de bozuyordu): duvarın tekrarı,
    // zeminin tekrarına bölünerek UV'ye yazılır.
    const ustYuk = kemerBasi - dukkanYuk;
    ekle(
      [true, false].map((sol) =>
        uvOlcekle(
          duvarDuzlemi(PARCA_UZUNLUGU, ustYuk, sol, dukkanYuk + ustYuk / 2, 0),
          DUKKAN_SAYISI / ZEMIN_TEKRAR.en,
          ustYuk / dukkanGen / ZEMIN_TEKRAR.boy,
        ),
      ),
      new MeshBasicMaterial({ map: zeminDokusu, color: TAS_TONU }),
    );

    // Dükkân önü süsleri: sol duvarda modelin ön yüzü (+z) +x'e, sağda -x'e döner.
    for (const sus of SUSLER) {
      const { sol, i } = sus;
      const dukkan = sol ? i % 4 : (i + 2) % 4;
      const solZ = PARCA_UZUNLUGU / 2 - (i + 0.5) * dukkanGen;
      const model = modeller[sus.model].clone();
      const derinlik = model.geometry.boundingBox!.max.z * 2 * sus.olcek;
      model.scale.setScalar(sus.olcek);
      model.rotation.y = sol ? Math.PI / 2 : -Math.PI / 2;
      model.position.set((sol ? -1 : 1) * (duvarX - DUKKAN_3D[dukkan].yerTasma - derinlik / 2), 0, sol ? solZ : -solZ);
      parca.add(model);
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
    tavanDokusu.anisotropy = zeminDokusu.anisotropy = anisotropi; // eğik bakışta desen bulanmaz
    ekle(
      [new CylinderGeometry(duvarX, duvarX, PARCA_UZUNLUGU, 16, 1, true, Math.PI / 2, Math.PI).rotateX(Math.PI / 2).translate(0, kemerBasi, 0)],
      new MeshBasicMaterial({ map: tavanDokusu, side: BackSide }),
    );

    // Kemerler, kirişler ve konsollar: hepsi tek geometri, tek ahşap malzeme. Işıksız: alt yüzler kararmasın, doku olduğu gibi görünsün.
    ahsapDokusu.colorSpace = SRGBColorSpace;
    ahsapDokusu.wrapS = ahsapDokusu.wrapT = RepeatWrapping;
    ahsapDokusu.anisotropy = anisotropi;
    const bloklar = Array.from({ length: KEMER.blok }, (_, b) => kemerBlogu((Math.PI * b) / KEMER.blok, (Math.PI * (b + 1)) / KEMER.blok));
    const konsollar = kemerKonsollari();
    const kemerGeolari: BufferGeometry[] = duvarKirisleri();
    for (let i = 0; i < DUKKAN_SAYISI; i += KEMER.aralik) {
      const z = PARCA_UZUNLUGU / 2 - i * dukkanGen;
      for (const blok of bloklar) kemerGeolari.push(blok.clone().translate(0, kemerBasi, z));
      for (const konsol of konsollar) kemerGeolari.push(konsol.clone().translate(0, 0, z));
    }
    ekle(kemerGeolari, new MeshBasicMaterial({ map: ahsapDokusu }));

    return parca;
  }, [dokular, tavanDokusu, zeminDokusu, ahsapDokusu, dukkanGltflari, modeller, anisotropi]);
}
