import { RENKLER } from './sabitler';

// Şimdilik karakter yerine küp.
export function Oyuncu() {
  return (
    <mesh position={[0, 0.5, 0]}>
      <boxGeometry args={[1, 1, 1]} />
      <meshStandardMaterial color={RENKLER.oyuncu} />
    </mesh>
  );
}
