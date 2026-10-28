import { useFrame } from '@react-three/fiber/native';
import { type RefObject, useEffect, useMemo, useRef } from 'react';
import { AdditiveBlending, Group, Mesh, MeshBasicMaterial, Sprite, SpriteMaterial, TetrahedronGeometry, Vector3 } from 'three';

import { useOyun } from '@/store/oyun';

import { haleDokusu, useModeller } from './modeller';
import { GUC, HAVUZA_DONUS, MAKS_DELTA, NAZAR, SERITLER } from './sabitler';
import type { Kosu } from './Yol';

const GUCLER = ['nazar'] as const; // yolda çıkanlar; lokum ve uçan halı kendi görevlerinde eklenecek
export type GucAdi = (typeof GUCLER)[number];
const MODELLER = ['nazar'] as const;
const rastgele = (n: number) => Math.floor(Math.random() * n);

// Engeller çağırır. koy: satır üretince boş bir şeritle; sırası geldiyse güçlendirme konur.
// patlat: nazar bir çarpmayı affedince, engelin ortasıyla; engel patlayarak yok olur.
export type GucIslem = { koy: (serit: number, z: number) => void; patlat: (yer: Vector3) => void };

type Props = { kosu: RefObject<Kosu>; oyuncu: RefObject<Mesh>; islem: RefObject<GucIslem> };

// Yolda aynı anda en fazla bir güçlendirme olur: tek grup, içinde her türün modeli, konunca biri açılır.
// Alınınca etkisi `kosu.guc`a yazılır. Nazar takılıyken oyuncunun çevresinde küçük bir boncuk döner.
export function Guclendirmeler({ kosu, oyuncu, islem }: Props) {
  const modeller = useModeller(MODELLER);
  const sonraki = useRef(GUC.ilk); // sonraki güçlendirmenin çıkacağı mesafe (m)
  const zaman = useRef(0); // süzülme ve dönme için

  const { yoldaki, hale, boncuk, parcalar, parilti } = useMemo(() => {
    const yoldaki = new Group();
    yoldaki.visible = false;
    const hale = new Sprite(new SpriteMaterial({ map: haleDokusu(), transparent: true, depthWrite: false }));
    hale.scale.setScalar(GUC.hale);
    yoldaki.add(hale);
    for (const ad of GUCLER) yoldaki.add(ortala(modeller[ad], GUC.boy, ad));
    const boncuk = ortala(modeller.nazar, NAZAR.boy, 'boncuk');
    boncuk.visible = false;
    // Patlama: nazar mavisi, beyaz ve altın küçük dörtyüzlüler + büyüyerek sönen parlak parıltı.
    const geo = new TetrahedronGeometry(NAZAR.parcaBoy);
    const renkler = [GUC.renk.nazar, '#FFFFFF', '#FFD27A'].map((color) => new MeshBasicMaterial({ color }));
    const parcalar = Array.from({ length: NAZAR.parca }, (_, i) => {
      const p = new Mesh(geo, renkler[i % renkler.length]);
      p.visible = false;
      p.userData.hiz = new Vector3();
      return p;
    });
    const parilti = new Sprite(
      new SpriteMaterial({ map: haleDokusu(), color: '#CFE6FF', transparent: true, depthWrite: false, blending: AdditiveBlending }),
    );
    parilti.visible = false;
    return { yoldaki, hale, boncuk, parcalar, parilti };
  }, [modeller]);
  const patlama = useRef(-1); // patlamadan beri geçen süre; -1: yok

  useEffect(() => {
    islem.current.koy = (serit, z) => {
      if (yoldaki.visible || kosu.current.mesafe < sonraki.current) return;
      const ad = GUCLER[rastgele(GUCLER.length)];
      for (const c of yoldaki.children) c.visible = c === hale || c.name === ad;
      hale.material.color.set(GUC.renk[ad]);
      yoldaki.position.set(SERITLER[serit], GUC.yukseklik, z);
      yoldaki.userData.ad = ad;
      yoldaki.visible = true;
      sonraki.current = kosu.current.mesafe + GUC.aralik.min + Math.random() * (GUC.aralik.max - GUC.aralik.min);
    };
    // Parçalar engelin ortasından her yöne (biraz yukarı ağırlıklı) saçılır, düşer ve küçülür.
    islem.current.patlat = (yer) => {
      patlama.current = 0;
      parilti.position.copy(yer);
      parilti.visible = true;
      for (const p of parcalar) {
        p.position.copy(yer);
        p.userData.hiz.randomDirection().multiplyScalar(NAZAR.parcaHizi * (0.5 + Math.random() / 2));
        p.userData.hiz.y = Math.abs(p.userData.hiz.y) + 1;
        p.visible = true;
      }
    };
  }, [islem, kosu, yoldaki, hale, parcalar, parilti]);

  function al(ad: GucAdi) {
    const g = kosu.current.guc;
    if (ad === 'nazar') g.nazar = true;
  }

  useFrame((_, delta) => {
    if (useOyun.getState().durum !== 'oynuyor') return;
    const dt = Math.min(delta, MAKS_DELTA);
    const k = kosu.current;
    const adim = k.hiz * dt;
    const o = oyuncu.current.position;
    zaman.current += dt;
    const t = zaman.current;

    k.guc.lokum = Math.max(0, k.guc.lokum - dt);
    k.guc.ucan_hali = Math.max(0, k.guc.ucan_hali - dt);

    if (yoldaki.visible) {
      const p = yoldaki.position;
      p.z += adim;
      p.y = GUC.yukseklik + Math.sin(t * GUC.suzulme.hiz) * GUC.suzulme.genlik;
      yoldaki.rotation.y += GUC.donme * dt;
      // Altın gibi: bu karede oyuncunun z'sinden geçtiyse ve x/y'de yakınsa alınır.
      const yakin = Math.abs(p.x - o.x) < GUC.toplamaPayi && Math.abs(p.y - o.y) < GUC.toplamaPayi;
      if (yakin && p.z > o.z - 0.5 && p.z - adim < o.z + 0.5) {
        al(yoldaki.userData.ad);
        yoldaki.visible = false;
      }
      if (p.z > HAVUZA_DONUS) yoldaki.visible = false;
    }

    // Nazar boncuğu oyuncunun çevresinde döner.
    boncuk.visible = k.guc.nazar;
    const aci = t * NAZAR.donme;
    boncuk.position.set(o.x + Math.cos(aci) * NAZAR.yaricap, o.y + NAZAR.yukseklik, o.z + Math.sin(aci) * NAZAR.yaricap);
    boncuk.rotation.y = -aci;

    if (patlama.current >= 0) {
      patlama.current += dt;
      const isik = 1 - patlama.current / NAZAR.patlama.sure;
      parilti.visible = isik > 0;
      parilti.material.opacity = Math.max(isik, 0);
      parilti.scale.setScalar(NAZAR.patlama.boy * (1 - isik / 2));
      parilti.position.z += adim;
      const kalan = 1 - patlama.current / NAZAR.parcaSure;
      for (const p of parcalar) {
        p.visible = kalan > 0;
        p.userData.hiz.y -= 9.8 * dt;
        p.position.addScaledVector(p.userData.hiz, dt);
        p.position.z += adim; // yol gibi geride kalır
        p.rotation.x += 10 * dt;
        p.scale.setScalar(Math.max(kalan, 0));
      }
      if (kalan <= 0) patlama.current = -1;
    }
  });

  return (
    <>
      <primitive object={yoldaki} />
      <primitive object={boncuk} />
      <primitive object={parilti} />
      {parcalar.map((p, i) => (
        <primitive key={i} object={p} />
      ))}
    </>
  );
}

// Model en uzun kenarı `boy` olacak şekilde ölçeklenir ve grubun ortasına alınır (taban y = 0 geliyor).
function ortala(model: Mesh, boy: number, ad: string) {
  const g = new Group();
  g.name = ad;
  const m = model.clone();
  const { min, max } = m.geometry.boundingBox!;
  const olcek = boy / Math.max(max.x - min.x, max.y - min.y, max.z - min.z);
  m.scale.setScalar(olcek);
  m.position.y = (-(max.y - min.y) * olcek) / 2;
  g.add(m);
  return g;
}
