import type { Mesh, Object3D } from 'three';

import { KOVALAYAN } from './sabitler';

// Oyuncunun kutusu görselinden biraz küçük sayılır: kıl payı sıyırmalar affedilir.
const PAY = { yan: 0.15, dikey: 0.05 }; // m, her kenardan

// AABB: iki kutu üç eksende de üst üste biniyorsa çarpışma var. İkisi de 1×1×1
// kutunun ölçeklenmiş hâli (engelde model grubun içinde), yarı boylar scale / 2 (eğilme boyu da scale.y'de).
// z'de engelin bu karede kat ettiği yol da sayılır: düşük FPS'te içinden geçip gitmesin.
export function carpisiyor(oyuncu: Mesh, engel: Object3D, engelOncekiZ: number) {
  const o = oyuncu.position;
  const e = engel.position;
  const ox = oyuncu.scale.x / 2 - PAY.yan;
  const oy = oyuncu.scale.y / 2 - PAY.dikey;
  const oz = oyuncu.scale.z / 2 - PAY.yan;
  const ez = engel.scale.z / 2;
  return (
    Math.abs(o.x - e.x) < ox + engel.scale.x / 2 &&
    Math.abs(o.y - e.y) < oy + engel.scale.y / 2 &&
    engelOncekiZ - ez < o.z + oz &&
    e.z + ez > o.z - oz
  );
}

// Çarpışma yandan mı (sürtünme)? Engel önceki karede zaten oyuncunun hizasındaysa
// (z'de üst üste) çarpma şerit değiştirirken ya da zıplayıp inerken olmuştur.
// x'te çok az değiyorsa da önden değil, sıyırma sayılır.
export function yandanMi(oyuncu: Mesh, engel: Object3D, engelOncekiZ: number) {
  const o = oyuncu.position;
  const oz = oyuncu.scale.z / 2 - PAY.yan;
  const ez = engel.scale.z / 2;
  const hizadaydi = engelOncekiZ - ez < o.z + oz && engelOncekiZ + ez > o.z - oz;
  const xDerinlik = oyuncu.scale.x / 2 - PAY.yan + engel.scale.x / 2 - Math.abs(o.x - engel.position.x);
  return hizadaydi || xDerinlik < KOVALAYAN.siyirma;
}
