import type { ReactNode } from "react";

interface LayoutProps {
  children: ReactNode;
  showHud?: boolean;
  className?: string;
}

export function Layout({
  children,
  showHud = false,
  className = "",
}: LayoutProps) {
  return (
    <div className={`min-h-screen bg-background flex flex-col ${className}`}>
      {!showHud && (
        <header className="bg-card border-b border-border/60 shadow-elevated px-6 py-3 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <span className="text-2xl">🏎️</span>
            <span
              className="font-display font-bold text-xl tracking-widest uppercase text-foreground"
              style={{ textShadow: "0 0 16px rgba(0,255,255,0.5)" }}
            >
              Kart Blitz
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-mono text-muted-foreground uppercase tracking-widest">
              Racing Game
            </span>
          </div>
        </header>
      )}
      <main className="flex-1 flex flex-col">{children}</main>
      {!showHud && (
        <footer className="bg-card/80 border-t border-border/40 px-6 py-3 text-center">
          <span className="text-xs text-muted-foreground font-mono">
            © {new Date().getFullYear()}. Built with love using{" "}
            <a
              href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(typeof window !== "undefined" ? window.location.hostname : "")}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary hover:opacity-80 transition-colors duration-200"
            >
              caffeine.ai
            </a>
          </span>
        </footer>
      )}
    </div>
  );
}
