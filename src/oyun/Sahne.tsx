import { Canvas } from '@react-three/fiber/native';
import { type RefObject, useRef } from 'react';
import type { Mesh } from 'three';

import { Engeller } from './Engeller';
import { type Girdi, Oyuncu } from './Oyuncu';
import { KAMERA, RENKLER } from './sabitler';
import { type Kosu, Yol } from './Yol';

type Props = { girdi: RefObject<Girdi>; kosu: RefObject<Kosu>; tur: number };

export function Sahne({ girdi, kosu, tur }: Props) {
  const oyuncu = useRef<Mesh>(null!); // Oyuncu hareket ettirir, Engeller çarpışmada okur

  return (
    <Canvas camera={{ position: [0, KAMERA.yukseklik, KAMERA.geriMesafe], fov: 60 }}>
      <color attach="background" args={[RENKLER.gokyuzu]} />
      <fog attach="fog" args={[RENKLER.gokyuzu, 20, 70]} />
      <ambientLight intensity={0.6} />
      <directionalLight position={[3, 8, 5]} intensity={1.5} />

      {/* tur değişince oyun nesneleri sıfırdan kurulur (tekrar oyna); Canvas ve GL bağlamı kalır */}
      <group key={tur}>
        <Yol kosu={kosu} />
        <Engeller kosu={kosu} oyuncu={oyuncu} />
        <Oyuncu girdi={girdi} kup={oyuncu} />
      </group>
    </Canvas>
  );
}
