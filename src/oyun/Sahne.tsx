import { Canvas } from '@react-three/fiber/native';
import { type RefObject, Suspense, useRef } from 'react';
import type { Mesh } from 'three';

import { type AltinKoy, Altinlar } from './Altinlar';
import { Engeller } from './Engeller';
import { Kovalayan } from './Kovalayan';
import { type Girdi, Oyuncu } from './Oyuncu';
import { KAMERA, RENKLER, SIS } from './sabitler';
import { type Kosu, Yol } from './Yol';

type Props = { girdi: RefObject<Girdi>; kosu: RefObject<Kosu>; tur: number };

export function Sahne({ girdi, kosu, tur }: Props) {
  const oyuncu = useRef<Mesh>(null!); // Oyuncu hareket ettirir; Engeller, Altinlar, Kovalayan okur
  const altinKoy = useRef<AltinKoy>(() => {}); // Altinlar doldurur, Engeller satır üretince çağırır

  return (
    <Canvas camera={{ position: [0, KAMERA.yukseklik, KAMERA.geriMesafe], fov: 60 }}>
      <color attach="background" args={[RENKLER.gokyuzu]} />
      <fog attach="fog" args={[RENKLER.gokyuzu, SIS.yakin, SIS.uzak]} />
      <ambientLight intensity={0.6} />
      <directionalLight position={[3, 8, 5]} intensity={1.5} />

      {/* tur değişince oyun nesneleri sıfırdan kurulur (tekrar oyna); Canvas ve GL bağlamı kalır */}
      {/* Dokular / modeller yüklenene kadar oyun nesneleri (ve koşu) bekler. */}
      <Suspense fallback={null}>
        <group key={tur}>
          <Yol kosu={kosu} />
          <Altinlar kosu={kosu} oyuncu={oyuncu} koy={altinKoy} />
          <Engeller kosu={kosu} girdi={girdi} oyuncu={oyuncu} altinKoy={altinKoy} />
          <Oyuncu girdi={girdi} kosu={kosu} kup={oyuncu} />
          <Kovalayan kosu={kosu} oyuncu={oyuncu} />
        </group>
      </Suspense>
    </Canvas>
  );
}
