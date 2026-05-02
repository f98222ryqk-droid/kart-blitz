import { CHARACTERS } from "@/constants/characters";
import { TOTAL_LAPS } from "@/constants/track";
import type { Character, GamePhase, PowerUpType } from "@/types/game";
import { create } from "zustand";

interface GameStore {
  // Character & player
  selectedCharacter: Character | null;
  playerNickname: string;
  setSelectedCharacter: (character: Character) => void;
  setPlayerNickname: (nickname: string) => void;

  // Race phase
  gamePhase: GamePhase;
  setGamePhase: (phase: GamePhase) => void;
  countdownValue: number;
  setCountdownValue: (value: number) => void;

  // Lap tracking
  currentLap: number;
  lapTimes: number[];
  totalTimeMs: number;
  raceStartTime: number | null;
  lapStartTime: number | null;
  startRace: () => void;
  completeLap: () => number;
  finishRace: () => void;

  // Position & power-ups
  playerPosition: number;
  setPlayerPosition: (position: number) => void;
  activeItem: PowerUpType;
  setActiveItem: (item: PowerUpType) => void;
  useItem: () => void;

  // Reset
  resetRace: () => void;
}

const initialState = {
  selectedCharacter: CHARACTERS[1],
  playerNickname: "",
  gamePhase: "lobby" as GamePhase,
  countdownValue: 3,
  currentLap: 1,
  lapTimes: [] as number[],
  totalTimeMs: 0,
  raceStartTime: null as number | null,
  lapStartTime: null as number | null,
  playerPosition: 1,
  activeItem: null as PowerUpType,
};

export const useGameStore = create<GameStore>((set, get) => ({
  ...initialState,

  setSelectedCharacter: (character) => set({ selectedCharacter: character }),
  setPlayerNickname: (nickname) => set({ playerNickname: nickname }),

  setGamePhase: (phase) => set({ gamePhase: phase }),
  setCountdownValue: (value) => set({ countdownValue: value }),

  startRace: () => {
    const now = Date.now();
    set({ raceStartTime: now, lapStartTime: now, currentLap: 1, lapTimes: [] });
  },

  completeLap: () => {
    const { lapStartTime, lapTimes, currentLap } = get();
    const now = Date.now();
    const lapTime = now - (lapStartTime ?? now);
    const newLapTimes = [...lapTimes, lapTime];
    const isLastLap = currentLap >= TOTAL_LAPS;
    set({
      lapTimes: newLapTimes,
      lapStartTime: now,
      currentLap: isLastLap ? currentLap : currentLap + 1,
    });
    return lapTime;
  },

  finishRace: () => {
    const { raceStartTime, lapTimes, lapStartTime } = get();
    const now = Date.now();
    const lastLapTime = now - (lapStartTime ?? now);
    const allLapTimes = [...lapTimes, lastLapTime];
    const totalTimeMs = now - (raceStartTime ?? now);
    set({ totalTimeMs, lapTimes: allLapTimes, gamePhase: "finished" });
  },

  setPlayerPosition: (position) => set({ playerPosition: position }),

  activeItem: null,
  setActiveItem: (item) => set({ activeItem: item }),
  useItem: () => set({ activeItem: null }),

  resetRace: () =>
    set({
      ...initialState,
      selectedCharacter: get().selectedCharacter,
      playerNickname: get().playerNickname,
    }),
}));
