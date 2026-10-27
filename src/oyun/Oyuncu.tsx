import { useFrame } from '@react-three/fiber/native';
import { type RefObject, useEffect, useRef } from 'react';
import type { Group, Mesh } from 'three';

import { useOyun } from '@/store/oyun';

import { useKarakter } from './karakterler';
import { EGILME, HIZLI_INIS_HIZI, KAMERA, KARAKTER, KOVALAYAN, MAKS_DELTA, SERIT_GECIS_HIZI, SERITLER, ZIPLAMA } from './sabitler';
import type { Kosu } from './Yol';

// Kaydırmanın bıraktığı istekler. Kaydırma bayrağı koyar, Oyuncu okuyup temizler.
export type Girdi = {
  serit: number; // 0 sol, 1 orta, 2 sağ
  zipla: boolean;
  egil: boolean;
};

// Oyuncu iki parça: görünmez küp çarpışma kutusudur (ref'i Sahne'den gelir, Engeller okur),
// turist modeli (`govde`) her kare küpün yerine taşınır.
export function Oyuncu({ girdi, kosu, kup }: { girdi: RefObject<Girdi>; kosu: RefObject<Kosu>; kup: RefObject<Mesh> }) {
  // t: kalkıştan beri geçen süre, y: yerden yükseklik
  const hareket = useRef({ havada: false, t: 0, y: 0, hizliInis: false, egilmeKalan: 0 });
  const govde = useRef<Group>(null!);
  const { model, mixer, eylem } = useKarakter('turist');

  useEffect(() => {
    eylem.kosma.play();
  }, [eylem]);

  useFrame(({ camera }, delta) => {
    if (useOyun.getState().durum !== 'oynuyor') return; // duraklatınca oyuncu donar
    const dt = Math.min(delta, MAKS_DELTA);
    const g = girdi.current;
    const h = hareket.current;
    const p = kup.current.position;
    mixer.update(dt);

    // Havadayken gelen zıplama isteği yok sayılır; eğilirken zıplamak eğilmeyi bitirir.
    if (g.zipla) {
      g.zipla = false;
      if (!h.havada) {
        h.havada = true;
        h.t = 0;
        h.hizliInis = false;
        h.egilmeKalan = 0;
      }
    }
    // Aşağı: eğilme başlar; havadaysa ayrıca hızlı iner, yere eğilmiş olarak düşer.
    if (g.egil) {
      g.egil = false;
      if (h.havada) h.hizliInis = true;
      h.egilmeKalan = EGILME.sure;
    }

    if (h.havada) {
      if (h.hizliInis) {
        h.y -= HIZLI_INIS_HIZI * dt;
      } else {
        // Yükseklik formülle (v₀t − ½gt²): her zıplama aynı yükseklik ve sürede.
        h.t += dt;
        h.y = h.t >= ZIPLAMA.sure ? 0 : ZIPLAMA.kalkisHizi * h.t - (ZIPLAMA.yercekimi * h.t * h.t) / 2;
      }
      if (h.y <= 0) {
        h.y = 0;
        h.havada = false;
      }
    }

    // Eğilince küp basıklaşır; çarpışma kutusu da bu boyu kullanır.
    h.egilmeKalan = Math.max(0, h.egilmeKalan - dt);
    const boy = h.egilmeKalan > 0 ? EGILME.boy : 1;
    kup.current.scale.y = boy;
    p.y = boy / 2 + h.y;

    // 1 - e^(-hız·delta): kare hızından bağımsız lerp oranı.
    p.x += (SERITLER[g.serit] - p.x) * (1 - Math.exp(-SERIT_GECIS_HIZI * dt));

    // Sürtünmeden hemen sonra sendeler: kısa süre sağa sola yatar.
    const sendeleme = kosu.current.kovalama - (KOVALAYAN.sure - KOVALAYAN.sendeleme);
    govde.current.rotation.z = sendeleme > 0 ? Math.sin(sendeleme * 40) * 0.3 : 0;
    govde.current.position.set(p.x, h.y, p.z);

    // Kamera oyuncunun arkasında ve yukarısında; x'te yumuşakça takip eder.
    camera.position.x += (p.x - camera.position.x) * (1 - Math.exp(-KAMERA.takipHizi * dt));
    camera.position.y = KAMERA.yukseklik;
    camera.position.z = p.z + KAMERA.geriMesafe;
    camera.lookAt(camera.position.x, 1, p.z - KAMERA.ileriBakis);
  });

  return (
    <>
      <mesh ref={kup} position={[0, 0.5, 0]} visible={false}>
        <boxGeometry args={[1, 1, 1]} />
      </mesh>
      {/* Model +z'ye bakar, oyuncu -z'ye koşar: yarım tur döner. */}
      <group ref={govde} rotation-y={Math.PI} scale={KARAKTER.turist / KARAKTER.modelBoyu}>
        <primitive object={model} />
      </group>
    </>
  );
}
