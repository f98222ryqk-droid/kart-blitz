# Kart Blitz — Design Brief

## Visual Direction
High-energy arcade racer with neon accents on dark night environment. Playful, fast, energetic interface that communicates motion and competition.

## Palette (OKLCH)
| Token | Light | Dark | Usage |
|-------|-------|------|-------|
| Primary | 0.52 0.21 254 | 0.65 0.22 259 | Cyan/electric blue buttons, active states |
| Secondary | 0.65 0.18 82 | 0.72 0.18 82 | Golden orange accents, highlights |
| Accent | 0.65 0.25 280 | 0.72 0.25 280 | Hot pink, power-up indicators |
| Background | 0.99 0 0 | 0.14 0 0 | Light/dark surfaces |
| Foreground | 0.15 0 0 | 0.94 0 0 | Text and interactive elements |
| Destructive | 0.55 0.22 25 | 0.65 0.19 22 | Warnings, collisions |

## Typography
| Role | Font | Usage |
|------|------|-------|
| Display | Space Grotesk | Headlines, character names, lap counter |
| Body | General Sans | UI text, descriptions |
| Mono | Geist Mono | Lap times, scores, leaderboard |

## Structural Zones
| Zone | Background | Border | Treatment |
|------|-----------|--------|----------|
| Header/Nav | Card/transparent | Primary accent | Minimal, dark with glowing border |
| Lobby (Character Select) | Background | None | Card grid with elevated shadows |
| Race HUD | Card/semi-transparent | Primary accent | Overlay with neon glows, backdrop blur |
| Leaderboard | Card | Border | Table with alternating row backgrounds |
| Footer | Muted/40% | Muted border | Dark, minimal |

## Component Patterns
- **Buttons**: `.btn-race` — uppercase, bold, cyan primary, scale-down on active, hover opacity
- **Cards**: `.card-glow` — rounded corners, semi-transparent bg, primary border glow, elevated shadow
- **HUD Text**: `.hud-text` — monospace, small bold, high contrast on dark
- **Neon Accents**: `.shadow-neon-cyan`, `.shadow-neon-pink` — inset glow for game UI

## Motion & Animation
- `pulse-glow`: 2s infinite opacity pulse for active/loading states
- `drift-bounce`: 1s infinite vertical bounce for power-up icons
- `transition-smooth`: 0.3s cubic-bezier on all interactive elements

## Constraints & Accessibility
- Foreground-on-background contrast ≥ 0.8 lightness difference (AA+ compliant)
- All interactive elements ≥ 44px touch targets
- HUD text uses monospace for clarity during fast gameplay
- Dark mode optimized for night racing environment
- Neon glows use opacity/blur for depth without overpower

## Differentiation
Every UI element communicates speed and energy through: sharp cyan accents, glowing shadows on interactive states, dynamic animations (pulse/bounce), and geometric bold typography that matches the arcade racing aesthetic.
