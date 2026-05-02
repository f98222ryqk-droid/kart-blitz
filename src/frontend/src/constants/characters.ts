import type { Character } from "@/types/game";

export const CHARACTERS: Character[] = [
  {
    id: "speedy-steve",
    name: "Speedy Steve",
    emoji: "⚡",
    color: "#00ffff",
    glowColor: "rgba(0,255,255,0.6)",
    stats: { speed: 95, acceleration: 60, handling: 55 },
    description: "Pure speed demon. Fastest on straights, tough to control.",
  },
  {
    id: "balanced-bobby",
    name: "Balanced Bobby",
    emoji: "🏎️",
    color: "#a855f7",
    glowColor: "rgba(168,85,247,0.6)",
    stats: { speed: 75, acceleration: 75, handling: 75 },
    description: "Perfect all-rounder. Great for beginners and pros alike.",
  },
  {
    id: "drifty-dave",
    name: "Drifty Dave",
    emoji: "🌀",
    color: "#ff0080",
    glowColor: "rgba(255,0,128,0.6)",
    stats: { speed: 65, acceleration: 85, handling: 95 },
    description: "Corner king. Insane handling, built for tight circuits.",
  },
];
