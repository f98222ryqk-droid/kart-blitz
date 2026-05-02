import { Layout } from "@/components/Layout";
import { CharacterCard } from "@/components/lobby/CharacterCard";
import { CHARACTERS } from "@/constants/characters";
import { useGameStore } from "@/store/gameStore";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";

export const Route = createFileRoute("/")({ component: LobbyPage });

function LobbyPage() {
  const navigate = useNavigate();
  const {
    selectedCharacter,
    setSelectedCharacter,
    playerNickname,
    setPlayerNickname,
  } = useGameStore();
  const [error, setError] = useState("");

  const canStart = !!playerNickname.trim() && !!selectedCharacter;

  const handleStart = () => {
    if (!playerNickname.trim()) {
      setError("Enter your nickname to race!");
      return;
    }
    if (!selectedCharacter) {
      setError("Pick a character first!");
      return;
    }
    setError("");
    navigate({ to: "/race" });
  };

  return (
    <Layout>
      <div
        data-ocid="lobby.page"
        className="flex-1 flex flex-col items-center justify-center px-4 py-10"
        style={{
          background:
            "radial-gradient(ellipse at 65% 20%, rgba(0,255,255,0.07) 0%, transparent 55%), radial-gradient(ellipse at 25% 85%, rgba(255,0,128,0.08) 0%, transparent 55%), radial-gradient(ellipse at 50% 50%, rgba(10,10,28,1) 0%, rgba(6,6,18,1) 100%)",
          minHeight: "100vh",
        }}
      >
        {/* Arcade header */}
        <div className="text-center mb-10 select-none">
          <div
            className="font-display font-black text-6xl md:text-8xl uppercase tracking-tighter mb-2"
            aria-label="KART BLITZ"
          >
            <span
              style={{
                color: "#fff",
                textShadow: "0 0 20px rgba(255,255,255,0.15)",
              }}
            >
              KART{" "}
            </span>
            <span
              style={{
                color: "#00ffff",
                textShadow:
                  "0 0 20px rgba(0,255,255,0.9), 0 0 60px rgba(0,255,255,0.4), 0 0 100px rgba(0,255,255,0.2)",
              }}
            >
              BLITZ
            </span>
          </div>
          <p className="text-muted-foreground font-mono text-xs uppercase tracking-[0.3em]">
            High-Speed Arcade Racing · {new Date().getFullYear()}
          </p>
        </div>

        {/* Character selection */}
        <div className="w-full max-w-4xl">
          <h2
            className="text-xs font-mono font-semibold uppercase tracking-[0.25em] mb-5 text-center"
            style={{ color: "rgba(0,255,255,0.7)" }}
          >
            ▸ Choose Your Racer
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
            {CHARACTERS.map((char, idx) => (
              <CharacterCard
                key={char.id}
                character={char}
                selected={selectedCharacter?.id === char.id}
                onSelect={() => {
                  setSelectedCharacter(char);
                  setError("");
                }}
                index={idx + 1}
              />
            ))}
          </div>
        </div>

        {/* Nickname input */}
        <div className="w-full max-w-md mb-6">
          <label
            htmlFor="nickname"
            className="block text-xs font-mono font-semibold uppercase tracking-[0.25em] mb-2"
            style={{ color: "rgba(0,255,255,0.7)" }}
          >
            ▸ Your Nickname
          </label>
          <input
            id="nickname"
            data-ocid="lobby.nickname_input"
            type="text"
            maxLength={16}
            placeholder="e.g. NeonRacer99"
            value={playerNickname}
            onChange={(e) => {
              setPlayerNickname(e.target.value);
              setError("");
            }}
            className="w-full rounded-xl px-4 py-3 font-mono text-sm text-foreground placeholder:text-muted-foreground/50 focus:outline-none transition-colors duration-200"
            style={{
              background: "rgba(20,20,40,0.9)",
              border: "1.5px solid rgba(0,255,255,0.25)",
              boxShadow: "inset 0 2px 8px rgba(0,0,0,0.3)",
            }}
            onFocus={(e) => {
              e.currentTarget.style.borderColor = "rgba(0,255,255,0.7)";
              e.currentTarget.style.boxShadow =
                "0 0 12px rgba(0,255,255,0.25), inset 0 2px 8px rgba(0,0,0,0.3)";
            }}
            onBlur={(e) => {
              e.currentTarget.style.borderColor = "rgba(0,255,255,0.25)";
              e.currentTarget.style.boxShadow =
                "inset 0 2px 8px rgba(0,0,0,0.3)";
            }}
          />
        </div>

        {/* Error */}
        {error && (
          <p
            data-ocid="lobby.error_state"
            className="text-xs font-mono mb-4 text-center"
            style={{ color: "#ff4466" }}
          >
            ⚠ {error}
          </p>
        )}

        {/* CTA */}
        <button
          type="button"
          data-ocid="lobby.start_button"
          onClick={handleStart}
          disabled={!canStart}
          className="relative font-display font-black text-base uppercase tracking-[0.15em] px-14 py-4 rounded-xl transition-all duration-300"
          style={{
            background: canStart
              ? "linear-gradient(135deg, rgba(0,200,255,1) 0%, rgba(0,255,200,0.85) 100%)"
              : "rgba(40,40,60,0.8)",
            color: canStart ? "#0a0a14" : "rgba(255,255,255,0.3)",
            boxShadow: canStart
              ? "0 0 24px rgba(0,255,255,0.6), 0 0 60px rgba(0,255,255,0.25), inset 0 1px 0 rgba(255,255,255,0.3)"
              : "none",
            border: canStart ? "none" : "1.5px solid rgba(255,255,255,0.08)",
            cursor: canStart ? "pointer" : "not-allowed",
          }}
        >
          {canStart ? "🏁 START RACE" : "SELECT CHARACTER + NICKNAME"}
        </button>

        {!canStart && (
          <p className="mt-3 text-[10px] text-muted-foreground font-mono tracking-wider">
            {!selectedCharacter && !playerNickname.trim()
              ? "Pick a racer and enter a nickname"
              : !selectedCharacter
                ? "Pick a racer to continue"
                : "Enter your nickname to continue"}
          </p>
        )}

        <p className="mt-6 text-xs text-muted-foreground font-mono tracking-widest">
          3 LAPS · 3 AI OPPONENTS
        </p>
      </div>
    </Layout>
  );
}
