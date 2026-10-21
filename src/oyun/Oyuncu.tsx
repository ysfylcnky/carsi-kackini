import { useFrame } from '@react-three/fiber/native';
import { useRef } from 'react';
import type { Mesh } from 'three';

import { KAMERA, RENKLER } from './sabitler';

// Şimdilik karakter yerine küp.
export function Oyuncu() {
  const kup = useRef<Mesh>(null!);

  useFrame(({ camera }, delta) => {
    // Kamera oyuncunun arkasında ve yukarısında; x'te yumuşakça takip eder.
    // 1 - e^(-hız·delta): kare hızından bağımsız lerp oranı.
    const oran = 1 - Math.exp(-KAMERA.takipHizi * delta);
    camera.position.x += (kup.current.position.x - camera.position.x) * oran;
    camera.position.y = KAMERA.yukseklik;
    camera.position.z = kup.current.position.z + KAMERA.geriMesafe;
    camera.lookAt(camera.position.x, 1, kup.current.position.z - KAMERA.ileriBakis);
  });

  return (
    <mesh ref={kup} position={[0, 0.5, 0]}>
      <boxGeometry args={[1, 1, 1]} />
      <meshStandardMaterial color={RENKLER.oyuncu} />
    </mesh>
  );
}
