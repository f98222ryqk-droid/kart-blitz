import { TRACK_WAYPOINTS } from "@/constants/track";
import { useMemo } from "react";
import * as THREE from "three";

function TreeCluster({
  position,
  color,
}: {
  position: [number, number, number];
  color: string;
}) {
  return (
    <group position={position}>
      <mesh position={[0, 1.2, 0]} castShadow>
        <coneGeometry args={[1.2, 2.8, 7]} />
        <meshStandardMaterial color={color} roughness={0.8} />
      </mesh>
      <mesh position={[0, 0, 0]} castShadow>
        <cylinderGeometry args={[0.2, 0.25, 1.0, 6]} />
        <meshStandardMaterial color="#3d2510" roughness={0.9} />
      </mesh>
    </group>
  );
}

function Grandstand({
  position,
  rotation,
}: {
  position: [number, number, number];
  rotation: number;
}) {
  return (
    <group position={position} rotation={[0, rotation, 0]}>
      {/* Base structure */}
      <mesh castShadow position={[0, 1, 0]}>
        <boxGeometry args={[12, 2, 3]} />
        <meshStandardMaterial color="#1a1a3e" roughness={0.7} metalness={0.2} />
      </mesh>
      {/* Roof */}
      <mesh castShadow position={[0, 2.3, -0.5]}>
        <boxGeometry args={[12, 0.3, 4]} />
        <meshStandardMaterial
          color="#ff0080"
          emissive="#ff0080"
          emissiveIntensity={0.3}
          roughness={0.5}
        />
      </mesh>
      {/* Support pillars */}
      {[-5, 0, 5].map((x) => (
        <mesh key={`pillar-${x}`} position={[x, 0, 0]} castShadow>
          <boxGeometry args={[0.4, 2, 0.4]} />
          <meshStandardMaterial color="#2d2d5e" roughness={0.6} />
        </mesh>
      ))}
      {/* Crowd dots (seats) */}
      {[-4, -2, 0, 2, 4].flatMap((x) =>
        [0, 0.6, 1.2].map((y) => (
          <mesh key={`seat-${x}-${y}`} position={[x, y + 0.8, 0.5]}>
            <sphereGeometry args={[0.22, 6, 6]} />
            <meshStandardMaterial
              color={
                ["#ff0080", "#00ffff", "#a855f7", "#f59e0b", "#22c55e"][
                  Math.abs(x + y * 2) % 5
                ]
              }
              roughness={0.8}
            />
          </mesh>
        )),
      )}
    </group>
  );
}

export function Track() {
  const { segments, edgesLeft, edgesRight } = useMemo(() => {
    const pts = TRACK_WAYPOINTS.map((wp) => new THREE.Vector3(...wp.position));
    const closed = [...pts, pts[0]];

    const segs = closed.slice(0, -1).map((pt, i) => {
      const next = closed[i + 1];
      const mid = pt.clone().add(next).multiplyScalar(0.5);
      const dir = next.clone().sub(pt);
      const len = dir.length();
      const angle = Math.atan2(dir.x, dir.z);
      const width = TRACK_WAYPOINTS[i].width;
      const key = `seg-${Math.round(pt.x * 10)}-${Math.round(pt.z * 10)}`;
      return { mid, angle, len, width, key };
    });

    const eL = closed.slice(0, -1).map((pt, i) => {
      const next = closed[i + 1];
      const dir = next.clone().sub(pt).normalize();
      const perp = new THREE.Vector3(-dir.z, 0, dir.x).multiplyScalar(
        TRACK_WAYPOINTS[i].width / 2,
      );
      const mid = pt.clone().add(next).multiplyScalar(0.5);
      const leftMid = mid.clone().add(perp);
      const segLen = pt.distanceTo(next);
      const angle = Math.atan2(dir.x, dir.z);
      const key = `el-${Math.round(pt.x * 10)}-${Math.round(pt.z * 10)}`;
      return { pos: leftMid, angle, segLen, key };
    });

    const eR = closed.slice(0, -1).map((pt, i) => {
      const next = closed[i + 1];
      const dir = next.clone().sub(pt).normalize();
      const perp = new THREE.Vector3(-dir.z, 0, dir.x).multiplyScalar(
        TRACK_WAYPOINTS[i].width / 2,
      );
      const mid = pt.clone().add(next).multiplyScalar(0.5);
      const rightMid = mid.clone().sub(perp);
      const segLen = pt.distanceTo(next);
      const angle = Math.atan2(dir.x, dir.z);
      const key = `er-${Math.round(pt.x * 10)}-${Math.round(pt.z * 10)}`;
      return { pos: rightMid, angle, segLen, key };
    });

    return { segments: segs, edgesLeft: eL, edgesRight: eR };
  }, []);

  return (
    <group>
      {/* Ground plane */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, -0.02, 0]}
        receiveShadow
      >
        <planeGeometry args={[400, 400]} />
        <meshStandardMaterial color="#0a1008" roughness={0.9} />
      </mesh>

      {/* Track segments with lane markings */}
      {segments.map(({ mid, angle, len, width, key }) => (
        <group key={key} position={mid} rotation={[0, angle, 0]}>
          {/* Main asphalt */}
          <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[width, len]} />
            <meshStandardMaterial color="#1a1a2e" roughness={0.6} />
          </mesh>
          {/* Center dashed line */}
          <mesh position={[0, 0.01, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[0.25, len * 0.6]} />
            <meshStandardMaterial
              color="#ffffff"
              emissive="#ffffff"
              emissiveIntensity={0.3}
              roughness={0.4}
            />
          </mesh>
        </group>
      ))}

      {/* Neon left edge lines (cyan) */}
      {edgesLeft.map(({ pos, angle, segLen, key }) => (
        <mesh key={key} position={pos} rotation={[0, angle, 0]} receiveShadow>
          <mesh rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[0.35, segLen]} />
            <meshStandardMaterial
              color="#00ffff"
              emissive="#00ffff"
              emissiveIntensity={2.5}
            />
          </mesh>
          {/* Barrier */}
          <mesh position={[0, 0.4, 0]}>
            <boxGeometry args={[0.3, 0.8, segLen]} />
            <meshStandardMaterial
              color="#0a2e2e"
              emissive="#00ffff"
              emissiveIntensity={0.1}
              roughness={0.5}
            />
          </mesh>
        </mesh>
      ))}

      {/* Neon right edge lines (pink) */}
      {edgesRight.map(({ pos, angle, segLen, key }) => (
        <mesh key={key} position={pos} rotation={[0, angle, 0]} receiveShadow>
          <mesh rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[0.35, segLen]} />
            <meshStandardMaterial
              color="#ff0080"
              emissive="#ff0080"
              emissiveIntensity={2.5}
            />
          </mesh>
          <mesh position={[0, 0.4, 0]}>
            <boxGeometry args={[0.3, 0.8, segLen]} />
            <meshStandardMaterial
              color="#2e0a1a"
              emissive="#ff0080"
              emissiveIntensity={0.1}
              roughness={0.5}
            />
          </mesh>
        </mesh>
      ))}

      {/* Start/Finish line at waypoint 0 */}
      <mesh
        position={[0, 0.02, -80]}
        rotation={[-Math.PI / 2, 0, 0]}
        receiveShadow
      >
        <planeGeometry args={[14, 3]} />
        <meshStandardMaterial
          color="#ffffff"
          emissive="#ffffff"
          emissiveIntensity={0.6}
        />
      </mesh>
      {/* Checkered finish line overlay */}
      {[-3, -1.5, 0, 1.5, 3].map((tx) =>
        [-1, 0.5].map((tz) => (
          <mesh
            key={`check-${tx}-${tz}`}
            position={[tx, 0.03, -80 + tz]}
            rotation={[-Math.PI / 2, 0, 0]}
          >
            <planeGeometry args={[1.4, 1.4]} />
            <meshStandardMaterial color="#000000" roughness={0.4} />
          </mesh>
        )),
      )}

      {/* Trees around track */}
      {[
        [100, 0, 0, "#1a4d1a"],
        [-100, 0, 0, "#1a4d2e"],
        [0, 0, 100, "#2e4d1a"],
        [0, 0, -100, "#1a3d1a"],
        [70, 0, 70, "#1a5020"],
        [-70, 0, 70, "#204d1a"],
        [70, 0, -70, "#1a4d30"],
        [-70, 0, -70, "#1a4020"],
        [110, 0, 40, "#1a4d1a"],
        [-110, 0, 40, "#2e5020"],
        [110, 0, -40, "#1a4030"],
        [-110, 0, -40, "#1a4d1a"],
      ].map(([x, y, z, c]) => (
        <TreeCluster
          key={`tree-${x}-${z}`}
          position={[x as number, y as number, z as number]}
          color={c as string}
        />
      ))}

      {/* Grandstands */}
      <Grandstand position={[0, 0, -100]} rotation={0} />
      <Grandstand position={[100, 0, 0]} rotation={-Math.PI / 2} />
      <Grandstand position={[-100, 0, 0]} rotation={Math.PI / 2} />
      <Grandstand position={[0, 0, 100]} rotation={Math.PI} />

      {/* Track lights on poles */}
      {[
        [85, 0, 0],
        [-85, 0, 0],
        [0, 0, 85],
        [0, 0, -85],
      ].map(([lx, , lz]) => (
        <group key={`pole-${lx}-${lz}`} position={[lx, 0, lz]}>
          <mesh position={[0, 4, 0]}>
            <cylinderGeometry args={[0.12, 0.16, 8, 6]} />
            <meshStandardMaterial
              color="#2a2a4e"
              roughness={0.6}
              metalness={0.4}
            />
          </mesh>
          <pointLight
            position={[0, 8.5, 0]}
            intensity={3}
            distance={30}
            color="#ffffff"
            castShadow={false}
          />
          <mesh position={[0, 8.5, 0]}>
            <sphereGeometry args={[0.35, 8, 8]} />
            <meshStandardMaterial
              color="#ffffcc"
              emissive="#ffffcc"
              emissiveIntensity={3}
            />
          </mesh>
        </group>
      ))}
    </group>
  );
}
