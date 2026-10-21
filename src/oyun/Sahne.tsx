import { Canvas } from '@react-three/fiber/native';
import type { RefObject } from 'react';

import { Engeller } from './Engeller';
import { type Girdi, Oyuncu } from './Oyuncu';
import { KAMERA, RENKLER } from './sabitler';
import { type Kosu, Yol } from './Yol';

type Props = { girdi: RefObject<Girdi>; kosu: RefObject<Kosu> };

export function Sahne({ girdi, kosu }: Props) {
  return (
    <Canvas camera={{ position: [0, KAMERA.yukseklik, KAMERA.geriMesafe], fov: 60 }}>
      <color attach="background" args={[RENKLER.gokyuzu]} />
      <fog attach="fog" args={[RENKLER.gokyuzu, 20, 70]} />
      <ambientLight intensity={0.6} />
      <directionalLight position={[3, 8, 5]} intensity={1.5} />

      <Yol kosu={kosu} />
      <Engeller kosu={kosu} />
      <Oyuncu girdi={girdi} />
    </Canvas>
  );
}
