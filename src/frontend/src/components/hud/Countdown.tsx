import { useEffect, useRef, useState } from "react";

interface CountdownProps {
  value: number;
}

const COUNT_COLORS: Record<number | string, string> = {
  3: "oklch(0.65 0.22 22)",
  2: "oklch(0.72 0.25 84)",
  1: "oklch(0.72 0.25 195)",
  0: "oklch(0.72 0.25 140)",
};

const COUNT_GLOW: Record<number | string, string> = {
  3: "rgba(255,100,0,0.9)",
  2: "rgba(255,200,0,0.9)",
  1: "rgba(0,255,255,0.9)",
  0: "rgba(0,255,128,0.9)",
};

export function Countdown({ value }: CountdownProps) {
  const [animKey, setAnimKey] = useState(0);
  const prevValue = useRef(value);

  useEffect(() => {
    if (value !== prevValue.current) {
      setAnimKey((k) => k + 1);
      prevValue.current = value;
    }
  }, [value]);

  const displayKey = value > 0 ? value : 0;
  const label = value > 0 ? String(value) : "GO!";
  const color = COUNT_COLORS[displayKey] ?? "oklch(0.94 0 0)";
  const glow = COUNT_GLOW[displayKey] ?? "rgba(255,255,255,0.7)";
  const isGo = value === 0;

  return (
    <div
      data-ocid="race.countdown_overlay"
      className="absolute inset-0 flex flex-col items-center justify-center z-30 pointer-events-none"
      style={{
        background: isGo
          ? "radial-gradient(ellipse at center, rgba(0,40,30,0.7) 0%, transparent 70%)"
          : "radial-gradient(ellipse at center, rgba(10,5,25,0.75) 0%, transparent 70%)",
      }}
    >
      {/* Ripple ring */}
      <div
        key={`ring-${animKey}`}
        aria-hidden="true"
        className="absolute rounded-full"
        style={{
          width: "320px",
          height: "320px",
          border: `2px solid ${color}`,
          opacity: 0,
          animation: "countdown-ring 0.8s ease-out forwards",
        }}
      />

      {/* Main label */}
      <div
        key={`label-${animKey}`}
        className="font-display font-black select-none"
        style={{
          fontSize: isGo ? "8rem" : "12rem",
          lineHeight: 1,
          color,
          textShadow: `0 0 40px ${glow}, 0 0 80px ${glow.replace("0.9", "0.5")}, 0 0 120px ${glow.replace("0.9", "0.2")}`,
          animation:
            "countdown-pop 0.5s cubic-bezier(0.34,1.56,0.64,1) forwards",
          letterSpacing: isGo ? "-0.02em" : "-0.04em",
        }}
      >
        {label}
      </div>

      {/* Sub label */}
      {!isGo && (
        <div
          className="font-mono text-sm tracking-[0.4em] uppercase mt-6"
          style={{ color: "oklch(0.5 0 0)" }}
        >
          Get Ready
        </div>
      )}
      {isGo && (
        <div
          key={`go-sub-${animKey}`}
          className="font-display font-bold text-2xl tracking-widest uppercase mt-4"
          style={{
            color: "oklch(0.72 0.25 140)",
            textShadow: "0 0 20px rgba(0,255,128,0.7)",
            animation:
              "countdown-pop 0.6s 0.15s cubic-bezier(0.34,1.56,0.64,1) both",
          }}
        >
          🏁 Race!
        </div>
      )}
    </div>
  );
}
