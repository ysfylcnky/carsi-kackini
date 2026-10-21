import { Canvas } from '@react-three/fiber/native';
import type { RefObject } from 'react';

import { Oyuncu } from './Oyuncu';
import { KAMERA, RENKLER } from './sabitler';
import { Yol } from './Yol';

export function Sahne({ serit }: { serit: RefObject<number> }) {
  return (
    <Canvas camera={{ position: [0, KAMERA.yukseklik, KAMERA.geriMesafe], fov: 60 }}>
      <color attach="background" args={[RENKLER.gokyuzu]} />
      <fog attach="fog" args={[RENKLER.gokyuzu, 20, 70]} />
      <ambientLight intensity={0.6} />
      <directionalLight position={[3, 8, 5]} intensity={1.5} />

      <Yol />
      <Oyuncu serit={serit} />
    </Canvas>
  );
}
