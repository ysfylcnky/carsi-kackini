import { useFrame } from '@react-three/fiber/native';
import { type RefObject, useRef } from 'react';
import type { Mesh } from 'three';

import { KAMERA, RENKLER, SERIT_GECIS_HIZI, SERITLER } from './sabitler';

type Props = { serit: RefObject<number> }; // 0 sol, 1 orta, 2 sağ

// Şimdilik karakter yerine küp.
export function Oyuncu({ serit }: Props) {
  const kup = useRef<Mesh>(null!);

  useFrame(({ camera }, delta) => {
    // 1 - e^(-hız·delta): kare hızından bağımsız lerp oranı.
    const p = kup.current.position;
    p.x += (SERITLER[serit.current] - p.x) * (1 - Math.exp(-SERIT_GECIS_HIZI * delta));

    // Kamera oyuncunun arkasında ve yukarısında; x'te yumuşakça takip eder.
    camera.position.x += (p.x - camera.position.x) * (1 - Math.exp(-KAMERA.takipHizi * delta));
    camera.position.y = KAMERA.yukseklik;
    camera.position.z = p.z + KAMERA.geriMesafe;
    camera.lookAt(camera.position.x, 1, p.z - KAMERA.ileriBakis);
  });

  return (
    <mesh ref={kup} position={[0, 0.5, 0]}>
      <boxGeometry args={[1, 1, 1]} />
      <meshStandardMaterial color={RENKLER.oyuncu} />
    </mesh>
  );
}
