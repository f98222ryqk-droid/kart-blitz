import { StatBar } from "@/components/lobby/StatBar";
import type { Character } from "@/types/game";

const STAT_ACCENTS: Record<string, "cyan" | "pink" | "purple"> = {
  "speedy-steve": "cyan",
  "balanced-bobby": "purple",
  "drifty-dave": "pink",
};

const CHAR_AVATARS: Record<string, string> = {
  "speedy-steve": "⚡",
  "balanced-bobby": "🏎️",
  "drifty-dave": "🌀",
};

interface CharacterCardProps {
  character: Character;
  selected: boolean;
  onSelect: () => void;
  index: number;
}

export function CharacterCard({
  character,
  selected,
  onSelect,
  index,
}: CharacterCardProps) {
  const accent = STAT_ACCENTS[character.id] ?? "cyan";
  const avatar = CHAR_AVATARS[character.id] ?? character.emoji;

  return (
    <button
      type="button"
      data-ocid={`character.item.${index}`}
      onClick={onSelect}
      className="relative flex flex-col items-center text-center rounded-2xl border-2 p-5 transition-all duration-300 cursor-pointer group overflow-hidden"
      style={{
        borderColor: selected ? character.color : "rgba(255,255,255,0.1)",
        background: selected
          ? `radial-gradient(ellipse at 50% 0%, ${character.glowColor.replace("0.6", "0.12")} 0%, rgba(20,20,35,0.95) 70%)`
          : "rgba(20,20,35,0.7)",
        boxShadow: selected
          ? `0 0 28px ${character.glowColor}, 0 0 60px ${character.glowColor.replace("0.6", "0.2")}, inset 0 0 20px ${character.glowColor.replace("0.6", "0.05")}`
          : "none",
      }}
    >
      {/* Corner tick mark when selected */}
      {selected && (
        <div
          className="absolute top-3 right-3 text-[10px] font-mono font-black px-2 py-0.5 rounded-full tracking-widest"
          style={{
            background: character.color,
            color: "#0a0a14",
            letterSpacing: "0.15em",
          }}
        >
          SELECTED
        </div>
      )}

      {/* Avatar */}
      <div
        className="text-5xl mb-3 transition-transform duration-300 group-hover:scale-110"
        style={
          selected
            ? { filter: `drop-shadow(0 0 12px ${character.color})` }
            : undefined
        }
      >
        {avatar}
      </div>

      {/* Name */}
      <h3
        className="font-display font-black text-base uppercase tracking-wider mb-1 leading-tight"
        style={{
          color: character.color,
          textShadow: selected ? `0 0 12px ${character.color}` : "none",
        }}
      >
        {character.name}
      </h3>

      {/* Description */}
      <p className="text-[11px] text-muted-foreground mb-4 leading-relaxed min-h-[2.5rem]">
        {character.description}
      </p>

      {/* Stat bars */}
      <div className="w-full space-y-2">
        <StatBar label="Speed" value={character.stats.speed} accent={accent} />
        <StatBar
          label="Accel"
          value={character.stats.acceleration}
          accent={accent}
        />
        <StatBar
          label="Handling"
          value={character.stats.handling}
          accent={accent}
        />
      </div>
    </button>
  );
}
