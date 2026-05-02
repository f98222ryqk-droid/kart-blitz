import type { Character } from "@/types/game";
import { motion } from "motion/react";

interface ResultsCardProps {
  playerNickname: string;
  selectedCharacter: Character | null;
  playerPosition: number;
  totalTimeMs: number;
  lapTimes: number[];
  totalLaps: number;
}

function formatTime(ms: number): string {
  const minutes = Math.floor(ms / 60000);
  const seconds = Math.floor((ms % 60000) / 1000);
  const millis = Math.floor((ms % 1000) / 10);
  return `${minutes}:${String(seconds).padStart(2, "0")}.${String(millis).padStart(2, "0")}`;
}

export function ResultsCard({
  playerNickname,
  selectedCharacter,
  playerPosition,
  totalTimeMs,
  lapTimes,
  totalLaps,
}: ResultsCardProps) {
  const isFirst = playerPosition === 1;

  const placementLabel =
    playerPosition === 1
      ? "🏆 1st Place!"
      : playerPosition === 2
        ? "🥈 2nd Place"
        : playerPosition === 3
          ? "🥉 3rd Place"
          : `P${playerPosition}`;

  const lapColors = [
    "oklch(0.72 0.25 195)",
    "oklch(0.75 0.22 280)",
    "oklch(0.72 0.25 330)",
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: "easeOut" }}
      data-ocid="results.card"
      className={`card-glow p-6 ${
        isFirst
          ? "ring-2 ring-yellow-400/70 shadow-[0_0_32px_rgba(250,204,21,0.35)]"
          : ""
      }`}
    >
      {/* Header row */}
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-3">
          <span
            className="text-3xl"
            style={{
              filter: selectedCharacter
                ? `drop-shadow(0 0 8px ${selectedCharacter.glowColor})`
                : undefined,
            }}
          >
            {selectedCharacter?.emoji ?? "🏎️"}
          </span>
          <div>
            <p className="font-display font-bold text-base text-foreground leading-tight">
              {playerNickname || "Unknown Racer"}
            </p>
            <p className="font-mono text-xs text-muted-foreground">
              {selectedCharacter?.name}
            </p>
          </div>
        </div>
        <div
          data-ocid="results.placement"
          className={`font-display font-black text-2xl tracking-tight ${
            isFirst ? "text-yellow-400" : "text-foreground"
          }`}
          style={isFirst ? { textShadow: "0 0 16px rgba(250,204,21,0.7)" } : {}}
        >
          {placementLabel}
        </div>
      </div>

      {/* Total time */}
      <div className="bg-muted/20 rounded-lg px-4 py-3 mb-5 text-center">
        <p className="font-mono text-xs text-muted-foreground uppercase tracking-widest mb-1">
          Total Race Time
        </p>
        <p
          data-ocid="results.total_time"
          className="font-display font-black text-3xl tabular-nums"
          style={{ color: "oklch(0.72 0.25 195)" }}
        >
          {formatTime(totalTimeMs)}
        </p>
      </div>

      {/* Lap breakdown */}
      <div>
        <p className="font-mono text-xs text-muted-foreground uppercase tracking-widest mb-3">
          Lap Times
        </p>
        <div
          className={`grid gap-2 grid-cols-${totalLaps <= 3 ? totalLaps : 3}`}
        >
          {Array.from({ length: totalLaps }).map((_, lapIdx) => {
            const lapTime = lapTimes[lapIdx];
            const isFastest =
              lapTime !== undefined &&
              lapTimes.length === totalLaps &&
              lapTime === Math.min(...lapTimes);
            return (
              <motion.div
                key={`lap-tile-${lapIdx + 1}`}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.2 + lapIdx * 0.1 }}
                data-ocid={`results.lap.${lapIdx + 1}`}
                className={`relative rounded-lg p-3 text-center ${
                  isFastest
                    ? "bg-primary/20 ring-1 ring-primary/50"
                    : "bg-muted/30"
                }`}
              >
                {isFastest && (
                  <span className="absolute -top-1.5 -right-1.5 text-[9px] font-bold bg-primary text-primary-foreground rounded px-1 uppercase tracking-wider">
                    Best
                  </span>
                )}
                <p className="font-mono text-xs text-muted-foreground mb-1">
                  Lap {lapIdx + 1}
                </p>
                <p
                  className="font-mono font-semibold text-sm tabular-nums"
                  style={{
                    color:
                      lapTime !== undefined
                        ? lapColors[lapIdx % lapColors.length]
                        : undefined,
                  }}
                >
                  {lapTime !== undefined ? formatTime(lapTime) : "—"}
                </p>
              </motion.div>
            );
          })}
        </div>
      </div>
    </motion.div>
  );
}
