import { Layout } from "@/components/Layout";
import { LeaderboardTable } from "@/components/results/LeaderboardTable";
import { ResultsCard } from "@/components/results/ResultsCard";
import { TOTAL_LAPS } from "@/constants/track";
import { useLeaderboard, useSubmitRaceResult } from "@/hooks/useLeaderboard";
import { useGameStore } from "@/store/gameStore";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";

export const Route = createFileRoute("/results")({ component: ResultsPage });

/* ─── Confetti particle ─── */
interface Particle {
  id: number;
  x: number;
  color: string;
  delay: number;
  size: number;
  drift: number;
}

function generateParticles(count: number): Particle[] {
  const colors = [
    "#facc15",
    "#00ffff",
    "#ff0080",
    "#a855f7",
    "#22d3ee",
    "#f97316",
  ];
  return Array.from({ length: count }).map((_, i) => ({
    id: i,
    x: Math.random() * 100,
    color: colors[i % colors.length],
    delay: Math.random() * 1.4,
    size: 6 + Math.random() * 8,
    drift: (Math.random() - 0.5) * 120,
  }));
}

const CONFETTI_PARTICLES = generateParticles(50);

function Confetti() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 overflow-hidden z-50"
    >
      {CONFETTI_PARTICLES.map((p) => (
        <motion.div
          key={`confetti-${p.id}`}
          className="absolute rounded-sm"
          style={{
            left: `${p.x}%`,
            top: "-10px",
            width: p.size,
            height: p.size,
            background: p.color,
            boxShadow: `0 0 6px ${p.color}88`,
          }}
          initial={{ y: -20, opacity: 1, rotate: 0, x: 0 }}
          animate={{
            y: typeof window !== "undefined" ? window.innerHeight + 60 : 900,
            opacity: [1, 1, 0],
            rotate: [0, 360 * (Math.random() > 0.5 ? 1 : -1) * 2],
            x: p.drift,
          }}
          transition={{
            duration: 2.4 + Math.random() * 1.2,
            delay: p.delay,
            ease: "easeIn",
          }}
        />
      ))}
    </div>
  );
}

/* ─── Main page ─── */
function ResultsPage() {
  const navigate = useNavigate();
  const {
    selectedCharacter,
    playerNickname,
    lapTimes,
    totalTimeMs,
    playerPosition,
    gamePhase,
  } = useGameStore();
  const submitted = useRef(false);
  const { data: leaderboard, isLoading } = useLeaderboard();
  const { mutate: submitResult } = useSubmitRaceResult();
  const [showConfetti, setShowConfetti] = useState(false);

  const isFirst = playerPosition === 1;

  useEffect(() => {
    if (gamePhase !== "finished" || submitted.current) return;
    if (!playerNickname || !selectedCharacter) return;
    submitted.current = true;
    submitResult({
      nickname: playerNickname,
      character: selectedCharacter.name,
      totalTimeMs,
      lapTimes,
      placement: playerPosition,
    });
  }, [
    gamePhase,
    playerNickname,
    selectedCharacter,
    submitResult,
    totalTimeMs,
    lapTimes,
    playerPosition,
  ]);

  useEffect(() => {
    if (isFirst) {
      setShowConfetti(true);
      const t = setTimeout(() => setShowConfetti(false), 4000);
      return () => clearTimeout(t);
    }
  }, [isFirst]);

  const handlePlayAgain = () => {
    useGameStore.getState().resetRace();
    navigate({ to: "/" });
  };

  if (gamePhase !== "finished") {
    navigate({ to: "/" });
    return null;
  }

  return (
    <Layout>
      <AnimatePresence>{showConfetti && <Confetti />}</AnimatePresence>

      <div
        data-ocid="results.page"
        className="flex-1 flex flex-col items-center px-4 sm:px-6 py-10 min-h-0 overflow-y-auto"
        style={{
          background: isFirst
            ? "radial-gradient(ellipse at 50% 0%, rgba(250,204,21,0.10) 0%, transparent 50%), radial-gradient(ellipse at 20% 80%, rgba(0,255,255,0.06) 0%, transparent 55%)"
            : "radial-gradient(ellipse at 70% 20%, rgba(255,0,128,0.07) 0%, transparent 55%), radial-gradient(ellipse at 20% 80%, rgba(0,255,255,0.07) 0%, transparent 55%)",
        }}
      >
        {/* ── Page title ── */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
          className="text-center mb-8"
        >
          <h1
            className="font-display font-black text-5xl uppercase tracking-tight mb-1"
            style={{
              textShadow: isFirst
                ? "0 0 30px rgba(250,204,21,0.8), 0 0 60px rgba(250,204,21,0.4)"
                : "0 0 30px rgba(255,0,128,0.7)",
            }}
          >
            {isFirst ? "🏆 Victory!" : "Race Over"}
          </h1>
          <p className="text-muted-foreground font-mono text-sm">
            {playerNickname && `${playerNickname} · `}
            {selectedCharacter?.name}
          </p>
        </motion.div>

        {/* ── Results card ── */}
        <div className="w-full max-w-xl mb-8">
          <ResultsCard
            playerNickname={playerNickname}
            selectedCharacter={selectedCharacter}
            playerPosition={playerPosition}
            totalTimeMs={totalTimeMs}
            lapTimes={lapTimes}
            totalLaps={TOTAL_LAPS}
          />
        </div>

        {/* ── Leaderboard ── */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.35, duration: 0.45 }}
          className="w-full max-w-xl mb-8"
        >
          <h2
            data-ocid="results.leaderboard_header"
            className="font-mono text-xs font-semibold text-muted-foreground uppercase tracking-widest mb-3"
          >
            🏆 Top 10 All-Time
          </h2>
          <LeaderboardTable
            entries={leaderboard}
            isLoading={isLoading}
            highlightNickname={playerNickname}
          />
        </motion.div>

        {/* ── Actions ── */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="flex gap-3"
        >
          <button
            type="button"
            data-ocid="results.play_again_button"
            onClick={handlePlayAgain}
            className="btn-race shadow-neon-cyan"
          >
            🔄 Race Again
          </button>
          <button
            type="button"
            data-ocid="results.back_lobby_button"
            onClick={handlePlayAgain}
            className="px-6 py-3 rounded-lg font-display font-bold text-sm uppercase tracking-wider border border-border/60 bg-card/50 text-muted-foreground hover:text-foreground hover:border-border transition-all duration-200"
          >
            ← Lobby
          </button>
        </motion.div>
      </div>
    </Layout>
  );
}
