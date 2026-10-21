import { useFrame } from '@react-three/fiber/native';
import { useMemo, useRef } from 'react';
import { BoxGeometry, type Group, MeshStandardMaterial } from 'three';

import { KOSU_HIZI, RENKLER, SERIT_GENISLIGI, ZEMIN_GENISLIGI, ZEMIN_UZUNLUGU } from './sabitler';

const CIZGI_ARALIGI = 4; // iki kesik çizgi arası (m)
const CIZGI_SAYISI = 20; // her şerit sınırında; sisin içine kadar yeter
const CIZGI_X = [-SERIT_GENISLIGI / 2, SERIT_GENISLIGI / 2];

// Zemin + kesikli şerit çizgileri. Çizgiler tek grupta; grup her karede
// biraz öne kayar ve bir aralık kadar ilerleyince başa sarar. Çizgiler
// periyodik olduğu için sarma görünmez, yeni nesne de oluşturulmaz.
export function Yol() {
  const cizgiler = useRef<Group>(null!);
  const geometri = useMemo(() => new BoxGeometry(0.12, 0.02, 1.5), []);
  const malzeme = useMemo(() => new MeshStandardMaterial({ color: RENKLER.cizgi }), []);

  useFrame((_, delta) => {
    cizgiler.current.position.z = (cizgiler.current.position.z + KOSU_HIZI * delta) % CIZGI_ARALIGI;
  });

  return (
    <>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 10 - ZEMIN_UZUNLUGU / 2]}>
        <planeGeometry args={[ZEMIN_GENISLIGI, ZEMIN_UZUNLUGU]} />
        <meshStandardMaterial color={RENKLER.zemin} />
      </mesh>

      <group ref={cizgiler}>
        {CIZGI_X.map((x) =>
          Array.from({ length: CIZGI_SAYISI }, (_, i) => (
            <mesh key={`${x}-${i}`} geometry={geometri} material={malzeme} position={[x, 0.01, 8 - i * CIZGI_ARALIGI]} />
          )),
        )}
      </group>
    </>
  );
}
