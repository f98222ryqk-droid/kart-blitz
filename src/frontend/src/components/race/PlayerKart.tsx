import {
  START_POSITION,
  START_ROTATION,
  TRACK_WAYPOINTS,
} from "@/constants/track";
import { useGameStore } from "@/store/gameStore";
import type { PowerUpType } from "@/types/game";
import { useFrame } from "@react-three/fiber";
import { forwardRef, useEffect, useImperativeHandle, useRef } from "react";
import * as THREE from "three";

const RESPAWN_DIST = 30;
const BOOST_MULTIPLIER = 1.2;
const BOOST_DURATION_MS = 2000;

export interface PlayerKartHandle {
  posRef: React.RefObject<THREE.Vector3>;
}

interface PlayerKartProps {
  onItemCollect: (item: PowerUpType) => void;
}

export const PlayerKart = forwardRef<PlayerKartHandle, PlayerKartProps>(
  function PlayerKart({ onItemCollect: _onItemCollect }, ref) {
    const kartRef = useRef<THREE.Group>(null);
    const posRef = useRef(new THREE.Vector3(...START_POSITION));
    const velRef = useRef(new THREE.Vector3());
    const rotRef = useRef(START_ROTATION[1]);
    const keys = useRef<Record<string, boolean>>({});
    const waypointIndex = useRef(0);
    const lapCount = useRef(0);
    const isDrifting = useRef(false);
    const driftTimer = useRef(0);
    const boostEndTime = useRef(0);
    const powerBoostEndFrame = useRef(0);
    const powerBoostFrameCount = useRef(0);
    const wheelRefs = useRef<THREE.Mesh[]>([]);
    const _driftTrailRef = useRef<THREE.Mesh[]>([]);

    const {
      selectedCharacter,
      gamePhase,
      completeLap,
      finishRace,
      activeItem,
      setPlayerPosition,
    } = useGameStore();
    const color = selectedCharacter?.color ?? "#00ffff";

    useImperativeHandle(ref, () => ({ posRef }));

    // Keyboard listeners
    useEffect(() => {
      const down = (e: KeyboardEvent) => {
        keys.current[e.code] = true;
      };
      const up = (e: KeyboardEvent) => {
        keys.current[e.code] = false;
        // Drift release boost
        if (e.code === "ShiftLeft" || e.code === "ShiftRight") {
          if (isDrifting.current && driftTimer.current > 0.3) {
            boostEndTime.current = Date.now() + BOOST_DURATION_MS;
          }
          isDrifting.current = false;
          driftTimer.current = 0;
        }
      };
      window.addEventListener("keydown", down);
      window.addEventListener("keyup", up);
      return () => {
        window.removeEventListener("keydown", down);
        window.removeEventListener("keyup", up);
      };
    }, []);

    useFrame((state, delta) => {
      if (!kartRef.current || gamePhase !== "racing") return;

      // Alias store action to plain name to avoid linter false-positive on hook detection
      const storeState = useGameStore.getState();
      const consumeItem = storeState.useItem;

      // Power-up activation (Space key)
      if (keys.current.Space && activeItem) {
        if (activeItem === "boost") {
          boostEndTime.current = Date.now() + 3000;
          powerBoostFrameCount.current = 0;
          powerBoostEndFrame.current = 10;
        }
        // shield: visual only — item cleared is enough
        // bomb: mark banana thrown
        consumeItem();
        keys.current.Space = false;
      }

      // If power boost frames active, multiply velocity once per frame
      if (powerBoostFrameCount.current < powerBoostEndFrame.current) {
        velRef.current.multiplyScalar(1.5);
        powerBoostFrameCount.current++;
      }

      const speedStat = (selectedCharacter?.stats.speed ?? 75) / 75;
      const handling = (selectedCharacter?.stats.handling ?? 75) / 75;
      const accelStat = (selectedCharacter?.stats.acceleration ?? 75) / 75;

      const isBoosting = Date.now() < boostEndTime.current;
      const boostFactor = isBoosting ? BOOST_MULTIPLIER : 1;
      const maxSpeed = 22 * speedStat * boostFactor;
      const accel = 18 * accelStat;
      const baseTurnSpeed = 2.2 * handling;

      // Drift state
      const shiftHeld = keys.current.ShiftLeft || keys.current.ShiftRight;
      if (
        shiftHeld &&
        (keys.current.ArrowLeft ||
          keys.current.KeyA ||
          keys.current.ArrowRight ||
          keys.current.KeyD)
      ) {
        isDrifting.current = true;
        driftTimer.current += delta;
      }

      const driftTurnMult = isDrifting.current ? 1.8 : 1.0;
      const turnSpeed = baseTurnSpeed * driftTurnMult;

      // Acceleration
      if (keys.current.ArrowUp || keys.current.KeyW) {
        velRef.current.x += Math.sin(rotRef.current) * accel * delta;
        velRef.current.z += Math.cos(rotRef.current) * accel * delta;
      }
      if (keys.current.ArrowDown || keys.current.KeyS) {
        velRef.current.x -= Math.sin(rotRef.current) * accel * 0.55 * delta;
        velRef.current.z -= Math.cos(rotRef.current) * accel * 0.55 * delta;
      }

      // Steering
      if (keys.current.ArrowLeft || keys.current.KeyA) {
        rotRef.current += turnSpeed * delta;
      }
      if (keys.current.ArrowRight || keys.current.KeyD) {
        rotRef.current -= turnSpeed * delta;
      }

      // Friction (drift = less traction)
      const friction = isDrifting.current ? 0.95 : 0.91;
      velRef.current.multiplyScalar(friction);

      // Clamp speed
      const spd = velRef.current.length();
      if (spd > maxSpeed) velRef.current.multiplyScalar(maxSpeed / spd);

      // Move
      posRef.current.add(velRef.current.clone().multiplyScalar(delta));
      posRef.current.y = 0.5;

      kartRef.current.position.copy(posRef.current);
      kartRef.current.rotation.y = rotRef.current;

      // Wheel spin based on speed
      const wheelSpin = velRef.current.length() * delta * 3;
      for (const w of wheelRefs.current) {
        w.rotation.x += wheelSpin;
      }

      // Respawn check
      let nearestDist = Number.POSITIVE_INFINITY;
      let nearestWp = 0;
      TRACK_WAYPOINTS.forEach((wp, idx) => {
        const wpPos = new THREE.Vector3(...wp.position);
        const d = posRef.current.distanceTo(wpPos);
        if (d < nearestDist) {
          nearestDist = d;
          nearestWp = idx;
        }
      });
      if (nearestDist > RESPAWN_DIST) {
        const respawnPos = new THREE.Vector3(
          ...TRACK_WAYPOINTS[nearestWp].position,
        );
        posRef.current.copy(respawnPos);
        posRef.current.y = 0.5;
        velRef.current.set(0, 0, 0);
      }

      // Lap detection via waypoint sequence
      const wp = TRACK_WAYPOINTS[waypointIndex.current];
      const wpPos = new THREE.Vector3(...wp.position);
      if (posRef.current.distanceTo(wpPos) < 10) {
        waypointIndex.current =
          (waypointIndex.current + 1) % TRACK_WAYPOINTS.length;
        if (waypointIndex.current === 0) {
          lapCount.current++;
          if (lapCount.current >= 3) {
            finishRace();
          } else {
            completeLap();
          }
        }
      }

      // Compute player standing vs AI by comparing waypoint progress
      // Player progress = lapCount * total + waypointIndex
      const playerProgress =
        lapCount.current * TRACK_WAYPOINTS.length + waypointIndex.current;
      setPlayerPosition(playerProgress);

      // Camera follow — smooth third-person
      const camDist = 12;
      const camHeight = 6;
      const camOffset = new THREE.Vector3(
        -Math.sin(rotRef.current) * camDist,
        camHeight,
        -Math.cos(rotRef.current) * camDist,
      );
      const targetCamPos = posRef.current.clone().add(camOffset);
      state.camera.position.lerp(targetCamPos, 0.08);
      state.camera.lookAt(
        posRef.current.clone().add(new THREE.Vector3(0, 0.5, 0)),
      );
    });

    const wheelPositions: [number, number, number][] = [
      [-0.8, -0.1, 0.8],
      [0.8, -0.1, 0.8],
      [-0.8, -0.1, -0.8],
      [0.8, -0.1, -0.8],
    ];

    return (
      <group ref={kartRef} position={START_POSITION}>
        {/* Kart body */}
        <mesh castShadow position={[0, 0.2, 0]}>
          <boxGeometry args={[1.4, 0.5, 2.2]} />
          <meshStandardMaterial
            color={color}
            emissive={color}
            emissiveIntensity={0.5}
            roughness={0.25}
            metalness={0.65}
          />
        </mesh>
        {/* Cabin */}
        <mesh castShadow position={[0, 0.6, -0.15]}>
          <boxGeometry args={[0.9, 0.45, 1.1]} />
          <meshStandardMaterial
            color={color}
            emissive={color}
            emissiveIntensity={0.25}
            roughness={0.4}
          />
        </mesh>
        {/* Spoiler */}
        <mesh castShadow position={[0, 0.7, -1.2]}>
          <boxGeometry args={[1.3, 0.09, 0.45]} />
          <meshStandardMaterial
            color={color}
            emissive={color}
            emissiveIntensity={0.5}
            roughness={0.2}
          />
        </mesh>
        {/* Front bumper */}
        <mesh castShadow position={[0, 0.15, 1.15]}>
          <boxGeometry args={[1.5, 0.3, 0.2]} />
          <meshStandardMaterial
            color="#1a1a2e"
            roughness={0.6}
            metalness={0.3}
          />
        </mesh>
        {/* Wheels */}
        {wheelPositions.map(([wx, wy, wz], wi) => (
          <mesh
            key={`pw-${wx}-${wz}`}
            ref={(el) => {
              if (el) wheelRefs.current[wi] = el;
            }}
            position={[wx, wy, wz]}
            rotation={[0, 0, Math.PI / 2]}
            castShadow
          >
            <cylinderGeometry args={[0.3, 0.3, 0.24, 12]} />
            <meshStandardMaterial color="#1a1a1a" roughness={0.95} />
          </mesh>
        ))}
        {/* Headlights */}
        <pointLight
          color={color}
          intensity={2.5}
          distance={10}
          position={[0, 0.5, 1.25]}
        />
        <pointLight
          color={color}
          intensity={1}
          distance={5}
          position={[0.4, 0.4, 1.15]}
        />
        <pointLight
          color={color}
          intensity={1}
          distance={5}
          position={[-0.4, 0.4, 1.15]}
        />
      </group>
    );
  },
);
