import { Canvas, useFrame } from '@react-three/fiber/native';
import { type RefObject, Suspense, useEffect, useRef } from 'react';
import type { Group, Mesh } from 'three';

import { type AltinKoy, Altinlar } from './Altinlar';
import { Engeller } from './Engeller';
import { type GucIslem, Guclendirmeler } from './Guclendirmeler';
import { Kovalayan } from './Kovalayan';
import { type Girdi, Oyuncu } from './Oyuncu';
import { ISIK, KAMERA, MENU_AKISI, RENKLER, SIS } from './sabitler';
import { type Kosu, yeniKosu, Yol } from './Yol';

// Geçici performans ölçümü (Sprint 5): yarım saniyede bir yazılır, HUD geliştirme modunda gösterir.
// gl.info kare başında sıfırlanır; useFrame çizimden önce çalıştığı için önceki karenin sayıları okunur.
export const olcum = { fps: 0, ucgen: 0, cizim: 0 };

function Olcum() {
  const sayac = useRef({ kare: 0, sure: 0 });
  useFrame(({ gl }, delta) => {
    const s = sayac.current;
    s.kare++;
    s.sure += delta;
    if (s.sure < 0.5) return;
    olcum.fps = Math.round(s.kare / s.sure);
    olcum.ucgen = gl.info.render.triangles;
    olcum.cizim = gl.info.render.calls;
    s.kare = 0;
    s.sure = 0;
  });
  return null;
}

// Suspense'in içindeki her şey yüklenip ekrana gelince bir kez çalışır (her turda yeniden).
function Hazir({ hazir }: { hazir: () => void }) {
  useEffect(hazir, [hazir]);
  return null;
}

// Arka plan, sis ve ışıklar; oyun ve menü sahnesinde aynı.
function Ortam() {
  return (
    <>
      <color attach="background" args={[RENKLER.sis]} />
      <fog attach="fog" args={[RENKLER.sis, SIS.yakin, SIS.uzak]} />
      <ambientLight color={ISIK.ortam.renk} intensity={ISIK.ortam.guc} />
      <directionalLight position={[3, 8, 5]} color={ISIK.yon.renk} intensity={ISIK.yon.guc} />
    </>
  );
}

// far: sisin bitiminden ötesi zaten görünmez, çizilmez.
const KAMERA_AYARI = { position: [0, KAMERA.yukseklik, KAMERA.geriMesafe] as const, fov: 60, far: SIS.uzak + 5 };

// Ana menünün arkasında yavaşça akan boş çarşı (oyuncu, engel yok).
// dispose={null}: menü kapanınca modellerin önbellekteki ortak geometri / dokuları silinmesin, oyun kullanıyor.
export function MenuSahnesi() {
  const kosu = useRef(yeniKosu());
  return (
    <Canvas camera={KAMERA_AYARI} onCreated={({ camera }) => camera.lookAt(0, 1.5, -KAMERA.ileriBakis)}>
      <Ortam />
      <Suspense fallback={null}>
        <group dispose={null}>
          <Yol kosu={kosu} akis={MENU_AKISI} />
        </group>
      </Suspense>
    </Canvas>
  );
}

// hazir: modeller yüklenince çağrılır; oyun (ve oyun müziği) o zaman başlar.
type Props = { girdi: RefObject<Girdi>; kosu: RefObject<Kosu>; tur: number; hazir: () => void };

export function Sahne({ girdi, kosu, tur, hazir }: Props) {
  const oyuncu = useRef<Mesh>(null!); // Oyuncu hareket ettirir; Engeller, Altinlar, Kovalayan okur
  const altinKoy = useRef<AltinKoy>(() => {}); // Altinlar doldurur, Engeller satır üretince çağırır
  const guc = useRef<GucIslem>({ koy: () => {}, patlat: () => {} }); // Guclendirmeler doldurur, Engeller çağırır
  const engeller = useRef<Group[]>([]); // Engeller doldurur, Kovalayan okur

  return (
    <Canvas camera={KAMERA_AYARI}>
      <Ortam />
      {__DEV__ && <Olcum />}

      {/* tur değişince oyun nesneleri sıfırdan kurulur (tekrar oyna); Canvas ve GL bağlamı kalır */}
      {/* Dokular / modeller yüklenene kadar oyun nesneleri (ve koşu) bekler. */}
      <Suspense fallback={null}>
        <group key={tur}>
          <Yol kosu={kosu} />
          <Altinlar kosu={kosu} oyuncu={oyuncu} koy={altinKoy} />
          <Guclendirmeler kosu={kosu} oyuncu={oyuncu} islem={guc} />
          <Engeller kosu={kosu} girdi={girdi} oyuncu={oyuncu} altinKoy={altinKoy} guc={guc} liste={engeller} />
          <Oyuncu girdi={girdi} kosu={kosu} kup={oyuncu} />
          <Kovalayan kosu={kosu} oyuncu={oyuncu} engeller={engeller} />
          <Hazir hazir={hazir} />
        </group>
      </Suspense>
    </Canvas>
  );
}
