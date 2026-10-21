import { useFrame } from '@react-three/fiber/native';
import { useMemo, useRef } from 'react';
import { BoxGeometry, type Group, MeshStandardMaterial, PlaneGeometry } from 'three';

import { KOSU_HIZI, PARCA_SAYISI, PARCA_UZUNLUGU, RENKLER, SERIT_GENISLIGI, ZEMIN_GENISLIGI } from './sabitler';

const CIZGI_ARALIGI = 4; // iki kesik çizgi arası (m); PARCA_UZUNLUGU'nu tam bölmeli
const CIZGI_X = [-SERIT_GENISLIGI / 2, SERIT_GENISLIGI / 2];
// Parça içindeki çizgilerin z'leri: parçalar uç uca gelince aralık bozulmaz.
const CIZGI_Z = Array.from({ length: PARCA_UZUNLUGU / CIZGI_ARALIGI }, (_, i) => PARCA_UZUNLUGU / 2 - CIZGI_ARALIGI / 2 - i * CIZGI_ARALIGI);
const ARKA_SINIR = 10 + PARCA_UZUNLUGU / 2; // parçanın merkezi buradan geçince kamera arkasında kalmıştır

// Nesne havuzu: sabit sayıda yol parçası. Her kare hepsi oyuncuya doğru kayar;
// kameranın arkasına geçen parça yeni oluşturulmaz, dizinin en önüne taşınır.
export function Yol() {
  const parcalar = useRef<Group[]>([]);
  const zeminGeo = useMemo(() => new PlaneGeometry(ZEMIN_GENISLIGI, PARCA_UZUNLUGU), []);
  const zeminMalz = useMemo(() => new MeshStandardMaterial({ color: RENKLER.zemin }), []);
  const cizgiGeo = useMemo(() => new BoxGeometry(0.12, 0.02, 1.5), []);
  const cizgiMalz = useMemo(() => new MeshStandardMaterial({ color: RENKLER.cizgi }), []);

  useFrame((_, delta) => {
    for (const parca of parcalar.current) {
      parca.position.z += KOSU_HIZI * delta;
      if (parca.position.z > ARKA_SINIR) parca.position.z -= PARCA_SAYISI * PARCA_UZUNLUGU;
    }
  });

  return Array.from({ length: PARCA_SAYISI }, (_, i) => (
    <group
      key={i}
      ref={(g) => {
        if (g) parcalar.current[i] = g;
      }}
      position={[0, 0, ARKA_SINIR - PARCA_UZUNLUGU / 2 - i * PARCA_UZUNLUGU]}
    >
      <mesh geometry={zeminGeo} material={zeminMalz} rotation={[-Math.PI / 2, 0, 0]} />
      {CIZGI_X.map((x) => CIZGI_Z.map((z) => <mesh key={`${x}${z}`} geometry={cizgiGeo} material={cizgiMalz} position={[x, 0.01, z]} />))}
    </group>
  ));
}
