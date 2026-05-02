interface StatBarProps {
  label: string;
  value: number;
  accent?: "cyan" | "pink" | "purple";
}

const ACCENT_COLORS: Record<
  NonNullable<StatBarProps["accent"]>,
  { fill: string; text: string }
> = {
  cyan: { fill: "rgba(0,255,255,0.85)", text: "#00ffff" },
  pink: { fill: "rgba(255,0,128,0.85)", text: "#ff0080" },
  purple: { fill: "rgba(168,85,247,0.85)", text: "#a855f7" },
};

export function StatBar({ label, value, accent = "cyan" }: StatBarProps) {
  const { fill, text } = ACCENT_COLORS[accent];
  return (
    <div className="flex items-center gap-2">
      <span className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground w-20 shrink-0">
        {label}
      </span>
      <div className="flex-1 h-[5px] bg-muted/40 rounded-full overflow-hidden">
        <div
          className="h-full rounded-full transition-all duration-500"
          style={{
            width: `${value}%`,
            background: fill,
            boxShadow: `0 0 6px ${fill}`,
          }}
        />
      </div>
      <span
        className="font-mono text-[10px] font-bold w-7 text-right"
        style={{ color: text }}
      >
        {value}
      </span>
    </div>
  );
}
