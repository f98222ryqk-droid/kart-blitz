import { POWER_UP_SPAWN_POINTS } from "@/constants/track";
import { useGameStore } from "@/store/gameStore";
import type { PowerUpType } from "@/types/game";
import { Stars } from "@react-three/drei";
import { Canvas, useFrame } from "@react-three/fiber";
import { useCallback, useRef } from "react";
import * as THREE from "three";
import { AIKart } from "./AIKart";
import { ItemBox } from "./ItemBox";
import { PlayerKart } from "./PlayerKart";
import type { PlayerKartHandle } from "./PlayerKart";
import { Track } from "./Track";

const AI_CONFIGS = [
  { index: 0, offsetStart: 3, colorHex: "#a855f7" },
  { index: 1, offsetStart: 7, colorHex: "#f59e0b" },
  { index: 2, offsetStart: 11, colorHex: "#22c55e" },
] as const;

// Syncs PlayerKart posRef into a shared proxy Vector3 each frame
function PlayerKartWithProxy({
  proxyRef,
  onItemCollect,
  innerRef,
}: {
  proxyRef: React.RefObject<THREE.Vector3>;
  onItemCollect: (item: PowerUpType) => void;
  innerRef: React.MutableRefObject<PlayerKartHandle | null>;
}) {
  useFrame(() => {
    const pos = innerRef.current?.posRef.current;
    if (pos && proxyRef.current) proxyRef.current.copy(pos);
  });
  return <PlayerKart ref={innerRef} onItemCollect={onItemCollect} />;
}

function SceneContent() {
  const playerRef = useRef<PlayerKartHandle | null>(null);
  const playerKartPosProxy = useRef<THREE.Vector3>(new THREE.Vector3());
  const setActiveItem = useGameStore((s) => s.setActiveItem);
  const setPlayerPosition = useGameStore((s) => s.setPlayerPosition);
  const aiFinishOrder = useRef<number[]>([]);

  const handleAIFinish = useCallback(
    (aiIndex: number) => {
      aiFinishOrder.current.push(aiIndex);
      // Player position = number of AIs that finished before player + 1
      // (worst case: all AIs finished, player is last)
      setPlayerPosition(aiFinishOrder.current.length + 1);
    },
    [setPlayerPosition],
  );

  const handleItemCollect = useCallback(
    (item: PowerUpType) => {
      setActiveItem(item);
    },
    [setActiveItem],
  );

  return (
    <>
      {/* Lighting */}
      <ambientLight intensity={0.35} />
      <directionalLight
        position={[20, 50, 20]}
        intensity={1.0}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-far={300}
        shadow-camera-left={-120}
        shadow-camera-right={120}
        shadow-camera-top={120}
        shadow-camera-bottom={-120}
      />
      <pointLight position={[0, 30, 0]} intensity={0.6} color="#4060ff" />
      <pointLight position={[0, 20, 80]} intensity={0.4} color="#ff0060" />
      <pointLight position={[0, 20, -80]} intensity={0.4} color="#00ffcc" />

      {/* Background */}
      <Stars
        radius={250}
        depth={80}
        count={4000}
        factor={4}
        saturation={0.1}
        fade
      />
      <fog attach="fog" args={["#080814", 100, 250]} />

      {/* Track */}
      <Track />

      {/* Item boxes — read player position from shared proxy */}
      {POWER_UP_SPAWN_POINTS.map(([px, py, pz]) => (
        <ItemBox
          key={`ib-${px}-${pz}`}
          position={[px, py, pz]}
          playerPosRef={playerKartPosProxy}
          onCollect={handleItemCollect}
        />
      ))}

      {/* Player kart — syncs posRef into proxy each frame */}
      <PlayerKartWithProxy
        proxyRef={playerKartPosProxy}
        onItemCollect={handleItemCollect}
        innerRef={playerRef}
      />

      {/* AI opponents */}
      {AI_CONFIGS.map((cfg) => (
        <AIKart
          key={`ai-${cfg.index}`}
          index={cfg.index}
          offsetStart={cfg.offsetStart}
          colorHex={cfg.colorHex}
          onFinish={handleAIFinish}
        />
      ))}
    </>
  );
}

export function RaceScene() {
  return (
    <Canvas
      shadows
      style={{ width: "100%", height: "100%", position: "absolute", inset: 0 }}
      camera={{ fov: 65, near: 0.1, far: 1000, position: [0, 8, -15] }}
    >
      <SceneContent />
    </Canvas>
  );
}
