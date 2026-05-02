import { TOTAL_LAPS, TRACK_WAYPOINTS } from "@/constants/track";
import { useFrame } from "@react-three/fiber";
import { useRef } from "react";
import * as THREE from "three";

const AI_SPEEDS = [0.14, 0.17, 0.2] as const;

interface AIKartProps {
  index: number;
  offsetStart: number;
  colorHex: string;
  onFinish?: (index: number) => void;
}

export function AIKart({
  index,
  offsetStart,
  colorHex,
  onFinish,
}: AIKartProps) {
  const kartRef = useRef<THREE.Group>(null);
  const tRef = useRef(offsetStart);
  const speed = AI_SPEEDS[index % AI_SPEEDS.length];
  const wheelRefs = useRef<THREE.Mesh[]>([]);
  const lapsCompleted = useRef(0);
  const finished = useRef(false);

  useFrame((_, delta) => {
    if (!kartRef.current) return;
    tRef.current += delta * speed;
    const total = TRACK_WAYPOINTS.length;

    // Track completed laps
    const prevLap = Math.floor((tRef.current - delta * speed) / total);
    const currLap = Math.floor(tRef.current / total);
    if (currLap > prevLap) {
      lapsCompleted.current = currLap;
      if (!finished.current && lapsCompleted.current >= TOTAL_LAPS) {
        finished.current = true;
        onFinish?.(index);
      }
    }

    const t = tRef.current % total;
    const idxA = Math.floor(t) % total;
    const idxB = (idxA + 1) % total;
    const frac = t - Math.floor(t);
    const posA = new THREE.Vector3(...TRACK_WAYPOINTS[idxA].position);
    const posB = new THREE.Vector3(...TRACK_WAYPOINTS[idxB].position);
    const pos = posA.clone().lerp(posB, frac);
    const dir = posB.clone().sub(posA).normalize();
    const angle = Math.atan2(dir.x, dir.z);

    kartRef.current.position.set(pos.x, 0.5, pos.z);
    kartRef.current.rotation.y = angle;

    // Spin wheels
    for (const w of wheelRefs.current) {
      w.rotation.x += delta * speed * 18;
    }
  });

  const wheelPositions: [number, number, number][] = [
    [-0.7, -0.1, 0.7],
    [0.7, -0.1, 0.7],
    [-0.7, -0.1, -0.7],
    [0.7, -0.1, -0.7],
  ];

  return (
    <group ref={kartRef}>
      {/* Kart body */}
      <mesh castShadow position={[0, 0.2, 0]}>
        <boxGeometry args={[1.2, 0.45, 2]} />
        <meshStandardMaterial
          color={colorHex}
          emissive={colorHex}
          emissiveIntensity={0.35}
          roughness={0.35}
          metalness={0.5}
        />
      </mesh>
      {/* Cabin */}
      <mesh castShadow position={[0, 0.55, -0.1]}>
        <boxGeometry args={[0.8, 0.4, 1]} />
        <meshStandardMaterial
          color={colorHex}
          emissive={colorHex}
          emissiveIntensity={0.15}
          roughness={0.5}
        />
      </mesh>
      {/* Spoiler */}
      <mesh castShadow position={[0, 0.65, -1.1]}>
        <boxGeometry args={[1.0, 0.08, 0.4]} />
        <meshStandardMaterial
          color={colorHex}
          emissive={colorHex}
          emissiveIntensity={0.4}
          roughness={0.3}
        />
      </mesh>
      {/* Wheels */}
      {wheelPositions.map(([wx, wy, wz], wi) => (
        <mesh
          key={`aiw-${index}-${wx}-${wz}`}
          ref={(el) => {
            if (el) wheelRefs.current[wi] = el;
          }}
          position={[wx, wy, wz]}
          rotation={[0, 0, Math.PI / 2]}
          castShadow
        >
          <cylinderGeometry args={[0.27, 0.27, 0.22, 10]} />
          <meshStandardMaterial color="#1a1a1a" roughness={0.95} />
        </mesh>
      ))}
      {/* Headlight */}
      <pointLight
        color={colorHex}
        intensity={1.5}
        distance={6}
        position={[0, 0.4, 1.1]}
      />
    </group>
  );
}
