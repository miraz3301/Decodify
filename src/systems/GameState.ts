import { bus } from '@/core/EventBus';

/**
 * Run state that must survive a scene restart: lives, coins, score, and
 * per-level death counts for the Decoder AI Guide.
 */
class GameState {
  lives = 3;
  /** Coins collected across the whole run (shown in the HUD). */
  coins = 0;
  score = 0;
  /** Coins collected in the current level (saved as the level best). */
  levelCoins = 0;
  /** Deaths on the current level (persists across retries, resets on new level). */
  levelDeaths = 0;
  currentLevelId = '';

  startRun(levelId: string): void {
    this.lives = 3;
    this.coins = 0;
    this.score = 0;
    this.levelDeaths = 0;
    this.currentLevelId = '';
    this.startLevel(levelId);
  }

  /** Entering a new level resets per-level counters; retrying keeps `levelDeaths`. */
  startLevel(levelId: string): void {
    if (this.currentLevelId !== levelId) {
      this.levelDeaths = 0;
    }
    this.currentLevelId = levelId;
    this.levelCoins = 0;
  }

  recordDeath(): void {
    this.levelDeaths += 1;
  }

  addCoin(): void {
    this.coins += 1;
    this.levelCoins += 1;
    this.addScore(10);
    bus.emit('coins:changed', { coins: this.coins });
  }

  addScore(points: number): void {
    this.score += points;
    bus.emit('score:changed', { score: this.score });
  }

  /** Returns true when the player still has lives left. */
  loseLife(): boolean {
    this.lives = Math.max(0, this.lives - 1);
    bus.emit('lives:changed', { lives: this.lives });
    return this.lives > 0;
  }

  reset(): void {
    this.lives = 3;
    this.coins = 0;
    this.score = 0;
    this.levelCoins = 0;
    this.levelDeaths = 0;
    this.currentLevelId = '';
  }
}

export const gameState = new GameState();