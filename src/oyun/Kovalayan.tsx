import { useFrame } from '@react-three/fiber/native';
import { type RefObject, useEffect, useMemo, useRef } from 'react';
import type { Group, Mesh } from 'three';

import { useOyun } from '@/store/oyun';

import { golgeOlustur, useKarakter } from './karakterler';
import { ANIM, KAMERA, KARAKTER, KOVALAYAN, MAKS_DELTA, zorlukla } from './sabitler';
import type { Kosu } from './Yol';

const OLCEK = KARAKTER.halici / KARAKTER.modelBoyu;

// Halıcı amca. Sürtünmeden sonra `kosu.kovalama` süresince oyuncunun hemen arkasına gelir;
// süre bitince yavaşça geri düşer ve kameranın arkasında kaybolur.
export function Kovalayan({ kosu, oyuncu }: { kosu: RefObject<Kosu>; oyuncu: RefObject<Mesh> }) {
  const govde = useRef<Group>(null!);
  const { model, mixer, eylem } = useKarakter('halici');
  const golge = useMemo(() => golgeOlustur(), []);

  useEffect(() => {
    eylem.kosma.play();
  }, [eylem]);

  useFrame((_, delta) => {
    if (useOyun.getState().durum !== 'oynuyor') return;
    const dt = Math.min(delta, MAKS_DELTA);
    const k = kosu.current;
    k.kovalama = Math.max(0, k.kovalama - dt);

    const p = govde.current.position;
    const oran = 1 - Math.exp(-KOVALAYAN.takipHizi * dt);
    if (k.kovalama > 0) p.z += (KOVALAYAN.yakinZ - p.z) * oran;
    else p.z = Math.min(KOVALAYAN.uzakZ, p.z + KOVALAYAN.geriKalma * dt);
    p.x += (oyuncu.current.position.x - p.x) * oran;
    golge.position.set(p.x, 0.02, p.z);

    // Kameranın arkasındayken çizilmez, animasyonu da işlenmez.
    const gorunur = p.z < KAMERA.geriMesafe;
    govde.current.visible = golge.visible = gorunur;
    if (!gorunur) return;
    eylem.kosma.timeScale = zorlukla(ANIM.haliciKosmaOrani, k.hiz);
    mixer.update(dt);
  });

  return (
    <>
      {/* Model +z'ye bakar, halıcı da oyuncunun peşinden -z'ye koşar: yarım tur döner. */}
      <group ref={govde} position-z={KOVALAYAN.uzakZ} rotation-y={Math.PI} scale={OLCEK}>
        <primitive object={model} />
      </group>
      <primitive object={golge} />
    </>
  );
}
