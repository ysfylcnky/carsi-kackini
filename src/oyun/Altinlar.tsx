import { useFrame } from '@react-three/fiber/native';
import { type RefObject, useEffect, useMemo, useRef } from 'react';
import { CylinderGeometry, type Mesh, MeshStandardMaterial } from 'three';

import { useOyun } from '@/store/oyun';

import { ALTIN, MAKS_DELTA, RENKLER, SERITLER, ZIPLAMA } from './sabitler';
import type { Kosu } from './Yol';

const ARKA_SINIR = 5; // oyuncunun bu kadar arkasına geçen altın havuza döner
const ZIPLAMA_YUKSEKLIGI = (ZIPLAMA.yercekimi * ZIPLAMA.sure ** 2) / 8;

// Engeller satır üretince çağırır: yay = alçak engelin üstünde zıplama yayı, değilse düz sıra.
export type AltinKoy = (serit: number, z: number, hiz: number, yay: boolean) => void;

// Nesne havuzu: sabit sayıda altın. Boştaki gizli bekler; oyuncu değince ya da
// arkada kalınca yine gizlenir.
export function Altinlar({ kosu, oyuncu, koy }: { kosu: RefObject<Kosu>; oyuncu: RefObject<Mesh>; koy: RefObject<AltinKoy> }) {
  const altinlar = useRef<Mesh[]>([]);
  const geo = useMemo(() => new CylinderGeometry(0.35, 0.35, 0.08, 16).rotateX(Math.PI / 2), []); // yüzü kameraya dönük disk
  const malz = useMemo(() => new MeshStandardMaterial({ color: RENKLER.altin, emissive: RENKLER.altin, emissiveIntensity: 0.3 }), []);

  useEffect(() => {
    koy.current = (serit, z, hiz, yay) => {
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
        altin.position.set(SERITLER[serit], 0.5 + y, az);
        altin.visible = true;
      }
    };
  }, [koy]);

  useFrame((_, delta) => {
    if (useOyun.getState().durum !== 'oynuyor') return;
    const dt = Math.min(delta, MAKS_DELTA);
    const adim = kosu.current.hiz * dt;
    const o = oyuncu.current.position;

    for (const altin of altinlar.current) {
      if (!altin.visible) continue;
      const p = altin.position;
      p.z += adim;
      altin.rotation.y += ALTIN.donmeHizi * dt;
      // Bu karede oyuncunun z'sinden geçtiyse ve x/y'de yakınsa toplanır (düşük FPS'te de kaçmaz).
      const yakin = Math.abs(p.x - o.x) < ALTIN.toplamaPayi && Math.abs(p.y - o.y) < ALTIN.toplamaPayi;
      if ((yakin && p.z > o.z - 0.5 && p.z - adim < o.z + 0.5) || p.z > ARKA_SINIR) {
        if (p.z <= ARKA_SINIR) kosu.current.altin++;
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
