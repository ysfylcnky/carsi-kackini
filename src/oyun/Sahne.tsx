import { Canvas } from '@react-three/fiber/native';
import type { RefObject } from 'react';

import { Oyuncu } from './Oyuncu';
import { KAMERA, RENKLER, ZEMIN_GENISLIGI, ZEMIN_UZUNLUGU } from './sabitler';

export function Sahne({ serit }: { serit: RefObject<number> }) {
  return (
    <Canvas camera={{ position: [0, KAMERA.yukseklik, KAMERA.geriMesafe], fov: 60 }}>
      <color attach="background" args={[RENKLER.gokyuzu]} />
      <fog attach="fog" args={[RENKLER.gokyuzu, 20, 70]} />
      <ambientLight intensity={0.6} />
      <directionalLight position={[3, 8, 5]} intensity={1.5} />

      {/* Zemin: oyuncunun biraz arkasından ileriye uzanan düzlem */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 10 - ZEMIN_UZUNLUGU / 2]}>
        <planeGeometry args={[ZEMIN_GENISLIGI, ZEMIN_UZUNLUGU]} />
        <meshStandardMaterial color={RENKLER.zemin} />
      </mesh>

      <Oyuncu serit={serit} />
    </Canvas>
  );
}
