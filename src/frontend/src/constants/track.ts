import type { Vector3 } from "three";

export const TOTAL_LAPS = 3;

export interface Waypoint {
  position: [number, number, number];
  width: number;
}

// Circuit waypoints in 3D space — oval track with chicanes
export const TRACK_WAYPOINTS: Waypoint[] = [
  { position: [0, 0, -80], width: 14 },
  { position: [30, 0, -70], width: 14 },
  { position: [60, 0, -50], width: 13 },
  { position: [80, 0, -20], width: 13 },
  { position: [80, 0, 20], width: 13 },
  { position: [60, 0, 50], width: 13 },
  { position: [30, 0, 70], width: 14 },
  { position: [0, 0, 80], width: 14 },
  { position: [-30, 0, 70], width: 14 },
  { position: [-60, 0, 50], width: 13 },
  { position: [-80, 0, 20], width: 13 },
  { position: [-80, 0, -20], width: 13 },
  { position: [-60, 0, -50], width: 13 },
  { position: [-30, 0, -70], width: 14 },
];

export const START_POSITION: [number, number, number] = [0, 0.5, -80];
export const START_ROTATION: [number, number, number] = [0, 0, 0];

export const TRACK_BOUNDS = { minX: -100, maxX: 100, minZ: -100, maxZ: 100 };

export const AI_COUNT = 3;

export const POWER_UP_SPAWN_POINTS: [number, number, number][] = [
  [40, 0.5, 0],
  [-40, 0.5, 0],
  [0, 0.5, 40],
  [0, 0.5, -40],
  [60, 0.5, -60],
  [-60, 0.5, 60],
];
