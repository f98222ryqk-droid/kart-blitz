import type { PowerUpType } from "@/types/game";
import { useFrame } from "@react-three/fiber";
import { useCallback, useRef, useState } from "react";
import * as THREE from "three";

const POWER_UPS: PowerUpType[] = [
  "boost",
  "shield",
  "bomb",
  "oil_slick",
  "lightning",
];
const RESPAWN_DELAY_MS = 10_000;
const COLLECT_DIST = 2.0;

interface ItemBoxProps {
  position: [number, number, number];
  playerPosRef: React.RefObject<THREE.Vector3>;
  onCollect: (item: PowerUpType) => void;
}

export function ItemBox({ position, playerPosRef, onCollect }: ItemBoxProps) {
  const meshRef = useRef<THREE.Mesh>(null);
  const ringRef = useRef<THREE.Mesh>(null);
  const [active, setActive] = useState(true);
  const lastCollectRef = useRef(0);

  const respawnTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);

  const checkCollision = useCallback(
    (playerPos: THREE.Vector3) => {
      if (!active) return;
      const boxPos = new THREE.Vector3(...position);
      if (playerPos.distanceTo(boxPos) < COLLECT_DIST) {
        const now = Date.now();
        if (now - lastCollectRef.current < 500) return;
        lastCollectRef.current = now;
        const item = POWER_UPS[Math.floor(Math.random() * POWER_UPS.length)];
        onCollect(item);
        setActive(false);
        if (respawnTimeout.current) clearTimeout(respawnTimeout.current);
        respawnTimeout.current = setTimeout(
          () => setActive(true),
          RESPAWN_DELAY_MS,
        );
      }
    },
    [active, position, onCollect],
  );

  useFrame((_, delta) => {
    if (!active) return;
    const player = playerPosRef.current;
    if (player) checkCollision(player);

    if (meshRef.current) {
      meshRef.current.rotation.y += delta * 2.2;
      meshRef.current.rotation.x += delta * 0.8;
      meshRef.current.position.y =
        position[1] + 0.5 + Math.sin(Date.now() * 0.002) * 0.25;
    }
    if (ringRef.current) {
      ringRef.current.rotation.z += delta * 1.5;
      ringRef.current.position.y =
        position[1] + 0.5 + Math.sin(Date.now() * 0.002) * 0.25;
    }
  });

  if (!active) return null;

  return (
    <group>
      {/* Glowing box */}
      <mesh ref={meshRef} position={position} castShadow>
        <boxGeometry args={[1.0, 1.0, 1.0]} />
        <meshStandardMaterial
          color="#ffe600"
          emissive="#ffa000"
          emissiveIntensity={1.8}
          roughness={0.2}
          metalness={0.5}
          transparent
          opacity={0.92}
        />
      </mesh>
      {/* Question mark face using plane */}
      {[0, Math.PI / 2, Math.PI, (3 * Math.PI) / 2].map((ry) => (
        <mesh
          key={`qm-${ry}`}
          position={[
            Math.sin(ry) * 0.52 + position[0],
            position[1] + 0.5 + Math.sin(Date.now() * 0.002) * 0.25,
            Math.cos(ry) * 0.52 + position[2],
          ]}
          rotation={[0, ry, 0]}
        >
          <planeGeometry args={[0.6, 0.6]} />
          <meshStandardMaterial
            color="#fff"
            emissive="#ffffff"
            emissiveIntensity={1.5}
            transparent
            opacity={0.8}
          />
        </mesh>
      ))}
      {/* Spinning ring */}
      <mesh ref={ringRef} position={position}>
        <torusGeometry args={[0.9, 0.06, 8, 24]} />
        <meshStandardMaterial
          color="#00ffff"
          emissive="#00ffff"
          emissiveIntensity={2}
        />
      </mesh>
      {/* Ground glow */}
      <pointLight
        position={[position[0], position[1] + 0.5, position[2]]}
        color="#ffa000"
        intensity={1.5}
        distance={5}
      />
    </group>
  );
}
