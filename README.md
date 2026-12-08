# Decodify

A dual-polarity 2D puzzle-platformer built with Phaser 3 and TypeScript.  Switch reality mid-jump between **Encrypted** and **Decoded** states, collect scattered **Key Shards** to unlock firewall gates, and breach all three stages of the Cipher Sector.

---

## Core Mechanics

- **Decode Mode (`[E]`):** Pressing `E` toggles the world between **Encrypted** (cyan) and **Decoded** (magenta) polarities. Only blocks matching the active polarity are physically solid; opposite-polarity blocks phase into translucent outlines.
- **Anti-Trap Grace Phasing:** Toggling polarity while overlapping a ghosted block delays solidification until the player exits the tile bounds, preventing unfair soft-locks or physics ejection.
- **Key Shard Exit Locks:** Each level scatters **Key Shards** across dual-polarity routes. The Goal portal stays locked (`LOCKED (N)`) until every shard in the stage is collected.
- **Procedural Web Audio Synthesizer (`src/systems/SoundEffects.ts`):** Zero-asset Web Audio API sound effects for jumping, polarity switching (rising/falling triangle chirps), coin pickups, shard chimes, enemy stomps, springs, damage, and stage clear—with instant mute toggle (`[M]`).

---

## Levels (World 1: Cipher Sector)

1. **`1-1` — Cipher Gate (2 Key Shards):** Introduces safe Encrypted/Decoded bridges, mid-jump polarity swaps over spike pits, and Key Shard exit unlocking.
2. **`1-2` — Phase Conduit (3 Key Shards):** Combines high-launch springs (`S`), moving platforms, patrolling Walkers, and vertical mid-air polarity switches.
3. **`1-3` — Kernel Breach (4 Key Shards):** High-precision final gauntlet requiring chained mid-air `[E]` toggles over spike trenches and multi-tier shard routing.

---

## Controls

| Action | Keys |
| :--- | :--- |
| **Move Left / Right** | `A` / `D` or `Left` / `Right` Arrow |
| **Jump (Variable Height)** | `W`, `Space`, `Z`, or `Up` Arrow |
| **Switch Polarity (Decode Mode)** | `E` |
| **Restart Current Level** | `R` |
| **Pause / Resume** | `P` or `Esc` |
| **Mute / Unmute Audio** | `M` |
| **Live Physics Tuning Panel** | `` ` `` (Backtick) |
| **Unlock All Levels (Level Select)** | `U` |

---

## Offline & Online AI Behaviour (`Decoder AI Guide`)

- **Trigger Condition:** When a player dies 2 or more times on the same stage (`gameState.levelDeaths >= 2`), the **Decoder Guide** dialogue panel activates at the bottom of the HUD (`src/ai/GuideAdvisor.ts`).
- **Offline Fallback (Default / Zero-Latency):** Immediately displays curated, stage-specific tactical hints tailored to the current level (`1-1`, `1-2`, or `1-3`) and death count—requiring zero network access or API keys.
- **Online AI Enhancement:** When an OpenAI-compatible gateway is configured via `.env.local` (`VITE_AI_BASE_URL`, `VITE_AI_API_KEY`, `VITE_AI_MODEL`), `GuideAdvisor` asynchronously queries `src/ai/client.ts` outside the frame loop and upgrades the banner with a dynamic, context-aware hint without blocking gameplay.

---

## Verification & Credits

- **Verification:** Passes `npm run check` (identity/secret scan, level schema validation across all 3 levels, strict TypeScript `tsc --noEmit`, Vitest unit tests, and Vite production build).
- **Credits:** Built on the official *Decodify* Phaser 3 + TypeScript starter framework with custom gameplay systems, procedural graphics/audio, level designs, and AI Guide integration.
