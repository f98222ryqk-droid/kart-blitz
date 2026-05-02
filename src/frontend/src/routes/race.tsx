import { Layout } from "@/components/Layout";
import { Countdown } from "@/components/hud/Countdown";
import { RaceHUD } from "@/components/hud/RaceHUD";
import { useGameState } from "@/hooks/useGameState";
import { useGameStore } from "@/store/gameStore";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { Suspense, lazy, useEffect } from "react";

export const Route = createFileRoute("/race")({ component: RacePage });

const RaceScene = lazy(() =>
  import("@/components/race/RaceScene").then((m) => ({ default: m.RaceScene })),
);

function RacePage() {
  const navigate = useNavigate();
  const {
    gamePhase,
    selectedCharacter,
    setGamePhase,
    isFinished,
    isCountdown,
    countdownValue,
  } = useGameState();

  useEffect(() => {
    if (!selectedCharacter) {
      navigate({ to: "/" });
      return;
    }
    if (gamePhase === "lobby") {
      setGamePhase("countdown");
      let count = 3;
      useGameStore.getState().setCountdownValue(count);
      const tick = setInterval(() => {
        count--;
        if (count <= 0) {
          clearInterval(tick);
          useGameStore.getState().setCountdownValue(0);
          setTimeout(() => {
            setGamePhase("racing");
            useGameStore.getState().startRace();
          }, 800);
        } else {
          useGameStore.getState().setCountdownValue(count);
        }
      }, 1000);
      return () => clearInterval(tick);
    }
  }, [selectedCharacter, gamePhase, navigate, setGamePhase]);

  useEffect(() => {
    if (isFinished) {
      setTimeout(() => navigate({ to: "/results" }), 1500);
    }
  }, [isFinished, navigate]);

  return (
    <Layout showHud>
      <div
        data-ocid="race.page"
        className="relative flex-1 bg-background overflow-hidden"
      >
        {/* 3D Scene */}
        <Suspense
          fallback={
            <div className="absolute inset-0 flex items-center justify-center">
              <div
                className="font-display font-bold text-2xl animate-pulse-glow"
                style={{ color: "oklch(0.72 0.25 195)" }}
              >
                Loading Track...
              </div>
            </div>
          }
        >
          <RaceScene />
        </Suspense>

        {/* HUD */}
        {(gamePhase === "racing" || gamePhase === "finished") && (
          <RaceHUD showKeyboardHints={gamePhase === "racing"} />
        )}

        {/* Countdown overlay */}
        {isCountdown && <Countdown value={countdownValue} />}

        {/* Finished overlay */}
        {isFinished && (
          <div
            data-ocid="race.finished_state"
            className="absolute inset-0 flex items-center justify-center z-20 bg-background/60 backdrop-blur-sm"
          >
            <div className="text-center">
              <div
                className="font-display font-bold text-6xl uppercase tracking-tight mb-2"
                style={{ textShadow: "0 0 40px rgba(255,0,128,0.9)" }}
              >
                🏁 Finished!
              </div>
              <p className="font-mono text-muted-foreground text-sm">
                Heading to results...
              </p>
            </div>
          </div>
        )}

        {/* Back button */}
        <button
          type="button"
          data-ocid="race.back_button"
          onClick={() => {
            useGameStore.getState().resetRace();
            navigate({ to: "/" });
          }}
          className="absolute top-4 left-1/2 -translate-x-1/2 z-10 text-xs font-mono text-muted-foreground hover:text-foreground transition-colors duration-200 bg-card/60 px-3 py-1.5 rounded-full border border-border/40"
        >
          ← Quit Race
        </button>
      </div>
    </Layout>
  );
}
