import { AI_COUNT } from "@/constants/track";
import { useMemo } from "react";

const AI_NAMES = ["Ziggy", "Roxy", "Blaze", "Jett"];

interface MiniLeaderboardProps {
  playerPosition: number;
  playerName?: string;
}

interface RacerEntry {
  name: string;
  isPlayer: boolean;
  position: number;
}

export function MiniLeaderboard({
  playerPosition,
  playerName = "YOU",
}: MiniLeaderboardProps) {
  const totalRacers = AI_COUNT + 1;

  const racers: RacerEntry[] = useMemo(() => {
    const entries: RacerEntry[] = [];
    const takenPositions = new Set<number>();
    takenPositions.add(playerPosition);
    entries.push({
      name: playerName,
      isPlayer: true,
      position: playerPosition,
    });

    AI_NAMES.slice(0, AI_COUNT).forEach((name, idx) => {
      let pos = idx + 1;
      // Shift AI positions around the player's position
      if (pos >= playerPosition) pos++;
      while (takenPositions.has(pos) && pos <= totalRacers) pos++;
      if (pos > totalRacers) pos = totalRacers;
      takenPositions.add(pos);
      entries.push({ name, isPlayer: false, position: pos });
    });

    return entries.sort((a, b) => a.position - b.position);
  }, [playerPosition, playerName, totalRacers]);

  const positionColors: Record<number, string> = {
    1: "oklch(0.83 0.19 84)",
    2: "oklch(0.72 0 0)",
    3: "oklch(0.65 0.22 22)",
  };

  return (
    <div
      data-ocid="race.mini_leaderboard"
      className="card-glow px-3 py-2 min-w-[180px]"
    >
      <div
        className="font-mono text-[10px] tracking-widest uppercase mb-2 text-center"
        style={{ color: "oklch(0.55 0 0)" }}
      >
        Standings
      </div>
      <div className="space-y-1">
        {racers.map((racer) => {
          const posColor = positionColors[racer.position] ?? "oklch(0.45 0 0)";
          return (
            <div
              key={`racer-${racer.name}`}
              data-ocid={`race.standings.item.${racer.position}`}
              className="flex items-center gap-2"
            >
              {/* Position number */}
              <span
                className="font-display font-black text-sm w-5 text-right"
                style={{
                  color: posColor,
                  textShadow:
                    racer.position <= 3 ? `0 0 8px ${posColor}` : "none",
                  minWidth: "16px",
                }}
              >
                {racer.position}
              </span>

              {/* Name */}
              <span
                className={`font-display font-bold text-xs truncate flex-1 ${racer.isPlayer ? "" : ""}`}
                style={{
                  color: racer.isPlayer
                    ? "oklch(0.72 0.25 195)"
                    : "oklch(0.7 0 0)",
                  textShadow: racer.isPlayer
                    ? "0 0 8px oklch(0.72 0.25 195 / 0.6)"
                    : "none",
                  letterSpacing: "0.05em",
                }}
              >
                {racer.isPlayer ? `▶ ${racer.name}` : racer.name}
              </span>

              {/* Player indicator dot */}
              {racer.isPlayer && (
                <span
                  aria-hidden="true"
                  className="w-1.5 h-1.5 rounded-full flex-shrink-0"
                  style={{
                    background: "oklch(0.72 0.25 195)",
                    boxShadow: "0 0 6px oklch(0.72 0.25 195 / 0.8)",
                  }}
                />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
