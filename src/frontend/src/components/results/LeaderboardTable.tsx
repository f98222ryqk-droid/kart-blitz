import { Skeleton } from "@/components/ui/skeleton";
import type { LeaderboardEntry } from "@/types/game";
import { motion } from "motion/react";

interface LeaderboardTableProps {
  entries: LeaderboardEntry[] | undefined;
  isLoading: boolean;
  highlightNickname?: string;
}

function formatTime(ms: number): string {
  const minutes = Math.floor(ms / 60000);
  const seconds = Math.floor((ms % 60000) / 1000);
  const millis = Math.floor((ms % 1000) / 10);
  return `${minutes}:${String(seconds).padStart(2, "0")}.${String(millis).padStart(2, "0")}`;
}

function formatDate(timestampMs: bigint): string {
  const d = new Date(Number(timestampMs) / 1_000_000);
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

const RANK_STYLES: Record<
  number,
  { label: string; colorStyle: React.CSSProperties; glow?: string }
> = {
  1: {
    label: "🥇",
    colorStyle: { color: "oklch(0.88 0.18 90)" },
    glow: "0 0 10px oklch(0.88 0.18 90 / 0.5)",
  },
  2: { label: "🥈", colorStyle: { color: "oklch(0.80 0.04 265)" } },
  3: { label: "🥉", colorStyle: { color: "oklch(0.70 0.15 55)" } },
};

export function LeaderboardTable({
  entries,
  isLoading,
  highlightNickname,
}: LeaderboardTableProps) {
  if (isLoading) {
    return (
      <div
        data-ocid="results.leaderboard_loading"
        className="card-glow p-4 space-y-2"
      >
        {Array.from({ length: 5 }).map((_, i) => (
          <Skeleton
            key={`lb-skel-${i + 1}`}
            className="h-9 w-full rounded-md bg-muted/40"
          />
        ))}
      </div>
    );
  }

  if (!entries || entries.length === 0) {
    return (
      <div
        data-ocid="results.leaderboard_empty"
        className="card-glow p-10 text-center"
      >
        <p className="text-3xl mb-3">🏁</p>
        <p className="font-mono text-sm text-muted-foreground">
          No scores yet — be the first on the board!
        </p>
      </div>
    );
  }

  const top10 = entries.slice(0, 10);

  return (
    <div
      data-ocid="results.leaderboard_table"
      className="card-glow overflow-hidden"
    >
      <table className="w-full">
        <thead>
          <tr className="border-b border-border/50 bg-muted/20">
            <th className="px-4 py-2.5 text-left font-mono text-xs text-muted-foreground uppercase tracking-widest w-10">
              #
            </th>
            <th className="px-4 py-2.5 text-left font-mono text-xs text-muted-foreground uppercase tracking-widest">
              Player
            </th>
            <th className="px-4 py-2.5 text-left font-mono text-xs text-muted-foreground uppercase tracking-widest hidden sm:table-cell">
              Kart
            </th>
            <th className="px-4 py-2.5 text-right font-mono text-xs text-muted-foreground uppercase tracking-widest">
              Time
            </th>
            <th className="px-4 py-2.5 text-right font-mono text-xs text-muted-foreground uppercase tracking-widest hidden sm:table-cell">
              Date
            </th>
          </tr>
        </thead>
        <tbody>
          {top10.map((entry, rankIdx) => {
            const rank = rankIdx + 1;
            const rankStyle = RANK_STYLES[rank];
            const isHighlighted = entry.nickname === highlightNickname;
            return (
              <motion.tr
                key={`lb-row-${entry.nickname}-${String(entry.totalTimeMs)}`}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.05 * rankIdx }}
                data-ocid={`results.leaderboard.item.${rank}`}
                className={`border-b border-border/20 last:border-0 transition-colors duration-150 ${
                  isHighlighted
                    ? "bg-primary/10 ring-1 ring-inset ring-primary/30"
                    : "hover:bg-muted/20"
                }`}
              >
                <td className="px-4 py-3 font-mono text-sm w-10">
                  {rankStyle ? (
                    <span
                      className="font-black"
                      style={{
                        ...rankStyle.colorStyle,
                        ...(rankStyle.glow
                          ? { textShadow: rankStyle.glow }
                          : {}),
                      }}
                    >
                      {rankStyle.label}
                    </span>
                  ) : (
                    <span className="text-muted-foreground font-bold">
                      {rank}
                    </span>
                  )}
                </td>
                <td className="px-4 py-3 font-mono text-sm text-foreground font-semibold">
                  <span className="flex items-center gap-1.5 min-w-0">
                    <span className="truncate">{entry.nickname}</span>
                    {isHighlighted && (
                      <span className="shrink-0 text-[9px] font-bold bg-primary/80 text-primary-foreground rounded px-1 uppercase tracking-wider">
                        You
                      </span>
                    )}
                  </span>
                </td>
                <td className="px-4 py-3 font-mono text-xs text-muted-foreground hidden sm:table-cell">
                  {entry.character}
                </td>
                <td
                  className="px-4 py-3 font-mono text-sm text-right font-semibold tabular-nums"
                  style={{ color: "oklch(0.72 0.25 195)" }}
                >
                  {formatTime(Number(entry.totalTimeMs))}
                </td>
                <td className="px-4 py-3 font-mono text-xs text-muted-foreground text-right hidden sm:table-cell">
                  {formatDate(entry.timestamp)}
                </td>
              </motion.tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
