import { TOTAL_LAPS } from "@/constants/track";
import { useGameState } from "@/hooks/useGameState";
import { useEffect, useRef, useState } from "react";
import { Countdown } from "./Countdown";
import { MiniLeaderboard } from "./MiniLeaderboard";
import { PowerUpSlot } from "./PowerUpSlot";

function SpeedGauge({ speed }: { speed: number }) {
  const maxSpeed = 180;
  const pct = Math.min(speed / maxSpeed, 1);
  const angle = -120 + pct * 240;

  return (
    <div
      data-ocid="race.speed_gauge"
      className="absolute bottom-4 right-4 z-10 flex flex-col items-center select-none"
    >
      <div className="relative w-28 h-28">
        {/* Background arc */}
        <svg
          viewBox="0 0 112 112"
          className="absolute inset-0 w-full h-full"
          aria-hidden="true"
        >
          <circle
            cx="56"
            cy="56"
            r="46"
            fill="none"
            stroke="rgba(255,255,255,0.07)"
            strokeWidth="8"
            strokeDasharray="241 480"
            strokeDashoffset="-120"
            strokeLinecap="round"
          />
          <circle
            cx="56"
            cy="56"
            r="46"
            fill="none"
            stroke="oklch(0.72 0.25 195)"
            strokeWidth="8"
            strokeDasharray={`${pct * 241} 480`}
            strokeDashoffset="-120"
            strokeLinecap="round"
            style={{
              filter: "drop-shadow(0 0 6px oklch(0.72 0.25 195 / 0.8))",
              transition: "stroke-dasharray 0.15s ease",
            }}
          />
        </svg>
        {/* Needle */}
        <div
          className="absolute inset-0 flex items-center justify-center"
          style={{
            transform: `rotate(${angle}deg)`,
            transformOrigin: "50% 50%",
            transition: "transform 0.15s ease",
          }}
          aria-hidden="true"
        >
          <div
            className="w-0.5 rounded-full"
            style={{
              height: "36px",
              background: "oklch(0.9 0.22 20)",
              marginBottom: "36px",
              boxShadow: "0 0 6px oklch(0.9 0.22 20 / 0.8)",
            }}
          />
        </div>
        {/* Center */}
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span
            className="font-display font-black leading-none"
            style={{
              fontSize: "1.6rem",
              color: "oklch(0.95 0.05 0)",
              textShadow: "0 0 12px rgba(0,255,255,0.6)",
            }}
          >
            {Math.round(speed)}
          </span>
          <span
            className="font-mono text-[9px] tracking-widest"
            style={{ color: "oklch(0.62 0 0)" }}
          >
            KM/H
          </span>
        </div>
      </div>
    </div>
  );
}

function LapDisplay({ currentLap }: { currentLap: number }) {
  return (
    <div
      data-ocid="race.lap_display"
      className="card-glow px-4 py-2 min-w-[90px]"
    >
      <div
        className="font-mono text-[10px] tracking-widest uppercase"
        style={{ color: "oklch(0.62 0 0)" }}
      >
        Lap
      </div>
      <div className="font-display font-black text-3xl leading-tight">
        <span
          style={{
            color: "oklch(0.72 0.25 195)",
            textShadow: "0 0 16px oklch(0.72 0.25 195 / 0.8)",
          }}
        >
          {currentLap}
        </span>
        <span className="text-xl" style={{ color: "oklch(0.45 0 0)" }}>
          {" "}
          / {TOTAL_LAPS}
        </span>
      </div>
    </div>
  );
}

function PositionBadge({ position }: { position: number }) {
  const suffix = ["ST", "ND", "RD", "TH"];
  const label = suffix[Math.min(position - 1, 3)];
  const isLeading = position === 1;
  return (
    <div
      data-ocid="race.position_display"
      className="card-glow px-4 py-2 text-center min-w-[80px]"
    >
      <div
        className="font-mono text-[10px] tracking-widest uppercase"
        style={{ color: "oklch(0.62 0 0)" }}
      >
        Place
      </div>
      <div className="font-display font-black text-2xl leading-tight flex items-end justify-center gap-0.5">
        <span
          style={{
            color: isLeading ? "oklch(0.83 0.19 84)" : "oklch(0.94 0 0)",
            textShadow: isLeading
              ? "0 0 16px oklch(0.83 0.19 84 / 0.8)"
              : "none",
          }}
        >
          {position}
        </span>
        <span
          className="font-mono text-xs pb-1"
          style={{ color: "oklch(0.55 0 0)" }}
        >
          {label}
        </span>
      </div>
    </div>
  );
}

function LapTimer({
  lapStartTime,
  lapTimes,
  formatTime,
}: {
  lapStartTime: number | null;
  lapTimes: number[];
  formatTime: (ms: number) => string;
}) {
  const [elapsed, setElapsed] = useState(0);
  const rafRef = useRef<number>(0);

  useEffect(() => {
    const tick = () => {
      setElapsed(lapStartTime ? Date.now() - lapStartTime : 0);
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafRef.current);
  }, [lapStartTime]);

  return (
    <div
      data-ocid="race.laptime_display"
      className="card-glow px-4 py-2 min-w-[150px]"
    >
      <div
        className="font-mono text-[10px] tracking-widest uppercase mb-1"
        style={{ color: "oklch(0.62 0 0)" }}
      >
        Current Lap
      </div>
      <div
        className="font-mono font-bold text-xl tabular-nums"
        style={{
          color: "oklch(0.72 0.25 195)",
          textShadow: "0 0 10px oklch(0.72 0.25 195 / 0.6)",
        }}
      >
        {formatTime(elapsed)}
      </div>
      {lapTimes.length > 0 && (
        <div className="mt-1.5 space-y-0.5 border-t border-border/30 pt-1.5">
          {lapTimes.map((t, i) => (
            <div
              key={`lap-hist-${i + 1}`}
              className="font-mono text-[11px] flex justify-between gap-3"
              style={{ color: "oklch(0.55 0 0)" }}
            >
              <span>L{i + 1}</span>
              <span>{formatTime(t)}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function EdgeGlow({ activeItem }: { activeItem: string | null }) {
  if (!activeItem) return null;
  const glowMap: Record<string, string> = {
    boost: "rgba(0,255,255,0.35)",
    shield: "rgba(0,255,128,0.35)",
    oil_slick: "rgba(255,220,0,0.35)",
    bomb: "rgba(255,60,60,0.35)",
    lightning: "rgba(180,60,255,0.35)",
  };
  const color = glowMap[activeItem] ?? "rgba(255,255,255,0.2)";
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-10"
      style={{
        boxShadow: `inset 0 0 60px 20px ${color}, inset 0 0 120px 40px ${color.replace("0.35", "0.15")}`,
        transition: "box-shadow 0.4s ease",
      }}
    />
  );
}

function KeyboardHints() {
  return (
    <div
      data-ocid="race.keyboard_hints"
      className="absolute bottom-4 left-1/2 -translate-x-1/2 z-10 card-glow px-4 py-2 flex gap-4 text-[11px] font-mono"
      style={{ color: "oklch(0.5 0 0)" }}
    >
      <span>
        <kbd className="font-bold text-foreground/60">W/↑</kbd> Fwd
      </span>
      <span>
        <kbd className="font-bold text-foreground/60">S/↓</kbd> Back
      </span>
      <span>
        <kbd className="font-bold text-foreground/60">A/D</kbd> Steer
      </span>
      <span>
        <kbd className="font-bold text-foreground/60">Shift</kbd> Drift
      </span>
      <span>
        <kbd className="font-bold text-foreground/60">Space</kbd> Item
      </span>
    </div>
  );
}

interface RaceHUDProps {
  speed?: number;
  showKeyboardHints?: boolean;
}

export function RaceHUD({
  speed = 0,
  showKeyboardHints = false,
}: RaceHUDProps) {
  const {
    currentLap,
    lapTimes,
    playerPosition,
    activeItem,
    formatTime,
    lapStartTime,
  } = useGameState();

  return (
    <>
      {/* Edge glow effect */}
      <EdgeGlow activeItem={activeItem} />

      {/* Top-left: Lap counter */}
      <div className="absolute top-4 left-4 z-10">
        <LapDisplay currentLap={currentLap} />
      </div>

      {/* Top-right: Position */}
      <div className="absolute top-4 right-40 z-10">
        <PositionBadge position={playerPosition} />
      </div>

      {/* Top-center: Mini leaderboard */}
      <div className="absolute top-4 left-1/2 -translate-x-1/2 z-10">
        <MiniLeaderboard playerPosition={playerPosition} />
      </div>

      {/* Bottom-left: Lap timer */}
      <div className="absolute bottom-16 left-4 z-10">
        <LapTimer
          lapStartTime={lapStartTime}
          lapTimes={lapTimes}
          formatTime={formatTime}
        />
      </div>

      {/* Bottom-left: Power-up slot */}
      <div className="absolute bottom-16 right-4 z-10">
        <PowerUpSlot activeItem={activeItem} />
      </div>

      {/* Bottom-right: Speed gauge */}
      <SpeedGauge speed={speed} />

      {/* Bottom-center: Keyboard hints */}
      {showKeyboardHints && <KeyboardHints />}
    </>
  );
}
