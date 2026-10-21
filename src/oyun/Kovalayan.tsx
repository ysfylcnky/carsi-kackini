import { useFrame } from '@react-three/fiber/native';
import { type RefObject, useRef } from 'react';
import type { Mesh } from 'three';

import { useOyun } from '@/store/oyun';

import { KOVALAYAN, MAKS_DELTA, RENKLER } from './sabitler';
import type { Kosu } from './Yol';

// Halıcı amca (şimdilik kutu). Sürtünmeden sonra `kosu.kovalama` süresince
// oyuncunun hemen arkasına gelir; süre bitince kameranın arkasına çekilir.
export function Kovalayan({ kosu, oyuncu }: { kosu: RefObject<Kosu>; oyuncu: RefObject<Mesh> }) {
  const kutu = useRef<Mesh>(null!);
  const t = useRef(0); // koşu sallantısı için geçen süre

  useFrame((_, delta) => {
    if (useOyun.getState().durum !== 'oynuyor') return;
    const dt = Math.min(delta, MAKS_DELTA);
    const k = kosu.current;
    k.kovalama = Math.max(0, k.kovalama - dt);
    t.current += dt;

    const p = kutu.current.position;
    const oran = 1 - Math.exp(-KOVALAYAN.takipHizi * dt);
    p.z += ((k.kovalama > 0 ? KOVALAYAN.yakinZ : KOVALAYAN.uzakZ) - p.z) * oran;
    p.x += (oyuncu.current.position.x - p.x) * oran;
    p.y = KOVALAYAN.boy / 2 + Math.abs(Math.sin(t.current * 10)) * 0.15;
  });

  return (
    <mesh ref={kutu} position={[0, KOVALAYAN.boy / 2, KOVALAYAN.uzakZ]}>
      <boxGeometry args={[0.9, KOVALAYAN.boy, 0.9]} />
      <meshStandardMaterial color={RENKLER.kovalayan} />
    </mesh>
  );
}
