export interface CharacterStats {
  speed: number;
  acceleration: number;
  handling: number;
}

export interface Character {
  id: string;
  name: string;
  emoji: string;
  color: string;
  glowColor: string;
  stats: CharacterStats;
  description: string;
}

export type PowerUpType =
  | "boost"
  | "shield"
  | "bomb"
  | "oil_slick"
  | "lightning"
  | null;

export type GamePhase = "lobby" | "countdown" | "racing" | "finished";

export interface RaceState {
  selectedCharacter: Character | null;
  playerNickname: string;
  gamePhase: GamePhase;
  currentLap: number;
  lapTimes: number[];
  totalTimeMs: number;
  playerPosition: number;
  activeItem: PowerUpType;
  countdownValue: number;
  raceStartTime: number | null;
  lapStartTime: number | null;
}

export interface LeaderboardEntry {
  nickname: string;
  character: string;
  totalTimeMs: bigint;
  timestamp: bigint;
}
