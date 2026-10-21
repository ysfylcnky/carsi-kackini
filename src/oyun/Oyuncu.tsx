import { useFrame } from '@react-three/fiber/native';
import { type RefObject, useRef } from 'react';
import type { Mesh } from 'three';

import { KAMERA, MAKS_DELTA, RENKLER, SERIT_GECIS_HIZI, SERITLER, ZIPLAMA } from './sabitler';

// Kaydırmanın bıraktığı istekler. Kaydırma bayrağı koyar, Oyuncu okuyup temizler.
export type Girdi = {
  serit: number; // 0 sol, 1 orta, 2 sağ
  zipla: boolean;
};

// Şimdilik karakter yerine küp.
export function Oyuncu({ girdi }: { girdi: RefObject<Girdi> }) {
  const kup = useRef<Mesh>(null!);
  const hava = useRef({ havada: false, t: 0 }); // t: kalkıştan beri geçen süre

  useFrame(({ camera }, delta) => {
    const dt = Math.min(delta, MAKS_DELTA);
    const g = girdi.current;
    const h = hava.current;
    const p = kup.current.position;

    // Havadayken gelen zıplama isteği yok sayılır.
    if (g.zipla) {
      g.zipla = false;
      if (!h.havada) {
        h.havada = true;
        h.t = 0;
      }
    }

    // Yükseklik formülle (v₀t − ½gt²): her zıplama aynı yükseklik ve sürede.
    let y = 0;
    if (h.havada) {
      h.t += dt;
      if (h.t >= ZIPLAMA.sure) h.havada = false;
      else y = ZIPLAMA.kalkisHizi * h.t - (ZIPLAMA.yercekimi * h.t * h.t) / 2;
    }
    p.y = 0.5 + y;

    // 1 - e^(-hız·delta): kare hızından bağımsız lerp oranı.
    p.x += (SERITLER[g.serit] - p.x) * (1 - Math.exp(-SERIT_GECIS_HIZI * dt));

    // Kamera oyuncunun arkasında ve yukarısında; x'te yumuşakça takip eder.
    camera.position.x += (p.x - camera.position.x) * (1 - Math.exp(-KAMERA.takipHizi * dt));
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
