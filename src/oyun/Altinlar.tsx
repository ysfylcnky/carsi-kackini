import { useFrame } from '@react-three/fiber/native';
import { type RefObject, useEffect, useMemo, useRef } from 'react';
import { CylinderGeometry, type Mesh, MeshLambertMaterial } from 'three';

import { olay } from '@/ses/ses';
import { useOyun } from '@/store/oyun';

import { ALTIN, HAVUZA_DONUS, LOKUM, MAKS_DELTA, RENKLER, SERITLER, ZIPLAMA } from './sabitler';
import type { Kosu } from './Yol';

const ZIPLAMA_YUKSEKLIGI = (ZIPLAMA.yercekimi * ZIPLAMA.sure ** 2) / 8;

// Engeller satır üretince çağırır: yay = alçak engelin üstünde zıplama yayı, değilse düz sıra.
// yukseklik: sıranın yerden yüksekliği (m; uçan halı altın yağmuru).
export type AltinKoy = (serit: number, z: number, hiz: number, yay: boolean, yukseklik?: number) => void;

// Nesne havuzu: sabit sayıda altın. Boştaki gizli bekler; oyuncu değince ya da
// arkada kalınca yine gizlenir.
export function Altinlar({ kosu, oyuncu, koy }: { kosu: RefObject<Kosu>; oyuncu: RefObject<Mesh>; koy: RefObject<AltinKoy> }) {
  const altinlar = useRef<Mesh[]>([]);
  // Altın sikke: ince silindir, yüzü kameraya dönük. Hafif kendi ışığı: çarşının loş yerinde de seçilir.
  const geo = useMemo(() => new CylinderGeometry(ALTIN.yaricap, ALTIN.yaricap, ALTIN.kalinlik, 20).rotateX(Math.PI / 2), []);
  const malz = useMemo(() => new MeshLambertMaterial({ color: RENKLER.altin, emissive: RENKLER.altin, emissiveIntensity: 0.35 }), []);

  useEffect(() => {
    koy.current = (serit, z, hiz, yay, yukseklik = 0) => {
      for (let i = 0; i < ALTIN.diziBoyu; i++) {
        const altin = altinlar.current.find((a) => !a.visible);
        if (!altin) return; // havuz doluysa kalanlar atlanır
        let y = 0;
        let az = z + ALTIN.siraOnu + i * ALTIN.aralik; // düz sıra satırın önünde: boş şeride yönlendirir
        if (yay) {
          // Yay oyuncunun zıplama eğrisiyle aynı: uzunluğu hız × zıplama süresi, ortası engelin üstü.
          const s = i / (ALTIN.diziBoyu - 1);
          const uzunluk = hiz * ZIPLAMA.sure;
          az = z + uzunluk / 2 - s * uzunluk;
          y = 4 * ZIPLAMA_YUKSEKLIGI * s * (1 - s);
        }
        altin.position.set(SERITLER[serit], 0.5 + y + yukseklik, az);
        altin.visible = true;
      }
    };
  }, [koy]);

  useFrame((_, delta) => {
    if (useOyun.getState().durum !== 'oynuyor') return;
    const dt = Math.min(delta, MAKS_DELTA);
    const adim = kosu.current.hiz * dt;
    const o = oyuncu.current.position;
    // Lokum yerken önündeki altınlar (her şeritte, her yükseklikte) oyuncuya doğru uçar.
    const cekim = kosu.current.guc.lokum > 0 ? 1 - Math.exp(-LOKUM.cekim * dt) : 0;

    for (const altin of altinlar.current) {
      if (!altin.visible) continue;
      const p = altin.position;
      p.z += adim;
      if (cekim > 0 && p.z > o.z - LOKUM.menzil && p.z < o.z + 1) p.lerp(o, cekim);
      altin.rotation.y += ALTIN.donmeHizi * dt;
      // Bu karede oyuncunun z'sinden geçtiyse ve x/y'de yakınsa toplanır (düşük FPS'te de kaçmaz).
      const yakin = Math.abs(p.x - o.x) < ALTIN.toplamaPayi && Math.abs(p.y - o.y) < ALTIN.toplamaPayi;
      if ((yakin && p.z > o.z - 0.5 && p.z - adim < o.z + 0.5) || p.z > HAVUZA_DONUS) {
        if (p.z <= HAVUZA_DONUS) {
          kosu.current.altin++;
          olay('altin');
        }
        altin.visible = false;
      }
    }
  });

  return Array.from({ length: ALTIN.havuz }, (_, i) => (
    <mesh
      key={i}
      ref={(m) => {
        if (m) altinlar.current[i] = m;
      }}
      geometry={geo}
      material={malz}
      visible={false}
    />
  ));
}
