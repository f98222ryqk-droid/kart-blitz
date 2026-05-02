import type { PowerUpType } from "@/types/game";
import { useEffect, useState } from "react";

const POWER_UP_CONFIG: Record<
  NonNullable<PowerUpType>,
  { icon: string; label: string; color: string; glow: string; bg: string }
> = {
  boost: {
    icon: "⚡",
    label: "SPEED",
    color: "oklch(0.72 0.25 195)",
    glow: "rgba(0,255,255,0.7)",
    bg: "rgba(0,255,255,0.08)",
  },
  shield: {
    icon: "🛡",
    label: "SHIELD",
    color: "oklch(0.72 0.25 140)",
    glow: "rgba(0,255,128,0.7)",
    bg: "rgba(0,255,128,0.08)",
  },
  oil_slick: {
    icon: "🍌",
    label: "OIL SLICK",
    color: "oklch(0.83 0.19 84)",
    glow: "rgba(255,220,0,0.7)",
    bg: "rgba(255,220,0,0.08)",
  },
  bomb: {
    icon: "💣",
    label: "BOMB",
    color: "oklch(0.65 0.22 22)",
    glow: "rgba(255,80,0,0.7)",
    bg: "rgba(255,80,0,0.08)",
  },
  lightning: {
    icon: "🌩",
    label: "LIGHTNING",
    color: "oklch(0.72 0.25 280)",
    glow: "rgba(180,60,255,0.7)",
    bg: "rgba(180,60,255,0.08)",
  },
};

interface PowerUpSlotProps {
  activeItem: PowerUpType;
}

export function PowerUpSlot({ activeItem }: PowerUpSlotProps) {
  const [timer, setTimer] = useState(0);
  const [animKey, setAnimKey] = useState(0);

  useEffect(() => {
    if (activeItem) {
      setTimer(10);
      setAnimKey((k) => k + 1);
      const interval = setInterval(() => {
        setTimer((t) => {
          if (t <= 1) {
            clearInterval(interval);
            return 0;
          }
          return t - 1;
        });
      }, 1000);
      return () => clearInterval(interval);
    }
    setTimer(0);
  }, [activeItem]);

  const cfg = activeItem ? POWER_UP_CONFIG[activeItem] : null;

  return (
    <div
      data-ocid="race.powerup_display"
      className="card-glow px-4 py-3 min-w-[120px] text-center"
      style={{
        background: cfg ? cfg.bg : "rgba(0,0,0,0.5)",
        borderColor: cfg ? cfg.color : "rgba(255,255,255,0.1)",
        transition: "background 0.3s ease, border-color 0.3s ease",
      }}
    >
      <div
        className="font-mono text-[10px] tracking-widest uppercase mb-2"
        style={{ color: "oklch(0.55 0 0)" }}
      >
        Item
      </div>

      {cfg ? (
        <>
          {/* Icon */}
          <div
            key={`icon-${animKey}`}
            className="text-4xl leading-none mb-2"
            style={{
              filter: `drop-shadow(0 0 12px ${cfg.glow})`,
              animation:
                "countdown-pop 0.4s cubic-bezier(0.34,1.56,0.64,1) forwards",
            }}
          >
            {cfg.icon}
          </div>
          {/* Label */}
          <div
            className="font-display font-bold text-xs tracking-widest"
            style={{ color: cfg.color, textShadow: `0 0 8px ${cfg.glow}` }}
          >
            {cfg.label}
          </div>
          {/* Timer bar */}
          {timer > 0 && (
            <div className="mt-2">
              <div
                className="h-1 rounded-full"
                style={{ background: "rgba(255,255,255,0.1)" }}
              >
                <div
                  className="h-1 rounded-full"
                  style={{
                    width: `${(timer / 10) * 100}%`,
                    background: cfg.color,
                    boxShadow: `0 0 6px ${cfg.glow}`,
                    transition: "width 1s linear",
                  }}
                />
              </div>
              <div
                className="font-mono text-[10px] mt-0.5"
                style={{ color: cfg.color }}
              >
                {timer}s
              </div>
            </div>
          )}
          {/* Press hint */}
          <div
            className="font-mono text-[9px] mt-1"
            style={{ color: "oklch(0.4 0 0)" }}
          >
            [Space] to use
          </div>
        </>
      ) : (
        <>
          <div className="text-3xl leading-none mb-1 opacity-20">?</div>
          <div
            className="font-mono text-[10px] tracking-widest"
            style={{ color: "oklch(0.35 0 0)" }}
          >
            No item
          </div>
          <div
            className="font-mono text-[9px] mt-1"
            style={{ color: "oklch(0.3 0 0)" }}
          >
            Pick up a crate
          </div>
        </>
      )}
    </div>
  );
}
