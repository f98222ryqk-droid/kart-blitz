import { TOTAL_LAPS } from "@/constants/track";
import { useGameStore } from "@/store/gameStore";
import { useCallback } from "react";

export function useGameState() {
  const store = useGameStore();

  const startCountdown = useCallback(() => {
    store.setGamePhase("countdown");
    store.setCountdownValue(3);

    const tick = (count: number) => {
      if (count <= 0) {
        store.setGamePhase("racing");
        store.startRace();
        return;
      }
      store.setCountdownValue(count);
      setTimeout(() => tick(count - 1), 1000);
    };

    setTimeout(() => tick(3), 200);
  }, [store]);

  const handleLapComplete = useCallback(() => {
    const { currentLap, gamePhase } = store;
    if (gamePhase !== "racing") return;
    if (currentLap >= TOTAL_LAPS) {
      store.finishRace();
    } else {
      store.completeLap();
    }
  }, [store]);

  const formatTime = useCallback((ms: number): string => {
    const minutes = Math.floor(ms / 60000);
    const seconds = Math.floor((ms % 60000) / 1000);
    const millis = Math.floor((ms % 1000) / 10);
    return `${minutes}:${String(seconds).padStart(2, "0")}.${String(millis).padStart(2, "0")}`;
  }, []);

  return {
    ...store,
    startCountdown,
    handleLapComplete,
    formatTime,
    totalLaps: TOTAL_LAPS,
    isRacing: store.gamePhase === "racing",
    isFinished: store.gamePhase === "finished",
    isLobby: store.gamePhase === "lobby",
    isCountdown: store.gamePhase === "countdown",
  };
}
