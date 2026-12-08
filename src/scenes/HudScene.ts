import Phaser from 'phaser';
import { GAME, SCENES } from '@/config/game';
import { bus } from '@/core/EventBus';
import { gameState } from '@/systems/GameState';
import type { DecodePolarity } from '@/types';

/**
 * Parallel HUD overlay scene: displays lives, coins, score, level title,
 * Key Shard progress, Decode Mode polarity ([E]), and the Decoder AI Guide panel.
 */
export class HudScene extends Phaser.Scene {
  private livesText!: Phaser.GameObjects.Text;
  private coinsText!: Phaser.GameObjects.Text;
  private scoreText!: Phaser.GameObjects.Text;
  private levelText!: Phaser.GameObjects.Text;
  private polarityText!: Phaser.GameObjects.Text;
  private shardsText!: Phaser.GameObjects.Text;
  private bannerText!: Phaser.GameObjects.Text;
  private bannerTimer?: Phaser.Time.TimerEvent;

  private guideContainer!: Phaser.GameObjects.Container;
  private guideSpeakerText!: Phaser.GameObjects.Text;
  private guideBodyText!: Phaser.GameObjects.Text;
  private guideTimer?: Phaser.Time.TimerEvent;

  constructor() {
    super(SCENES.HUD);
  }

  create(): void {
    const labelStyle: Phaser.Types.GameObjects.Text.TextStyle = {
      fontFamily: 'monospace',
      fontSize: '15px',
      color: '#ffffff',
      backgroundColor: '#0b1020cc',
      padding: { x: 8, y: 4 },
    };

    this.livesText = this.add.text(16, 14, `LIVES: ${gameState.lives}`, labelStyle);
    this.coinsText = this.add.text(132, 14, `COINS: ${gameState.coins}`, labelStyle);
    this.scoreText = this.add.text(252, 14, `SCORE: ${gameState.score}`, labelStyle);

    this.levelText = this.add
      .text(GAME.WIDTH - 16, 14, '', labelStyle)
      .setOrigin(1, 0);

    this.polarityText = this.add.text(16, 46, '[E] MODE: ENCRYPTED', {
      fontFamily: 'monospace',
      fontSize: '14px',
      color: '#00f0ff',
      backgroundColor: '#072630dd',
      padding: { x: 8, y: 4 },
    });

    this.shardsText = this.add.text(224, 46, 'SHARDS: 0/0', {
      fontFamily: 'monospace',
      fontSize: '14px',
      color: '#38bdf8',
      backgroundColor: '#0b1020dd',
      padding: { x: 8, y: 4 },
    });

    this.bannerText = this.add
      .text(GAME.WIDTH / 2, 84, '', {
        fontFamily: 'monospace',
        fontSize: '14px',
        color: '#e6f7ff',
        backgroundColor: '#0b1020dd',
        padding: { x: 12, y: 6 },
      })
      .setOrigin(0.5, 0)
      .setVisible(false);

    // Bottom Decoder AI Guide dialogue box
    const panelWidth = Math.min(720, GAME.WIDTH - 48);
    const panelHeight = 68;
    const panelBg = this.add
      .rectangle(0, 0, panelWidth, panelHeight, 0x071324, 0.92)
      .setStrokeStyle(2, 0x00f0ff, 0.9);

    this.guideSpeakerText = this.add.text(
      -panelWidth / 2 + 14,
      -panelHeight / 2 + 8,
      'DECODER GUIDE',
      {
        fontFamily: 'monospace',
        fontSize: '12px',
        color: '#00f0ff',
      },
    );

    this.guideBodyText = this.add.text(
      -panelWidth / 2 + 14,
      -panelHeight / 2 + 26,
      '',
      {
        fontFamily: 'monospace',
        fontSize: '13px',
        color: '#f1f5f9',
        wordWrap: { width: panelWidth - 28 },
      },
    );

    this.guideContainer = this.add
      .container(GAME.WIDTH / 2, GAME.HEIGHT - 50, [
        panelBg,
        this.guideSpeakerText,
        this.guideBodyText,
      ])
      .setVisible(false);

    const onLevelStarted = (payload: {
      levelId: string;
      name: string;
      hint?: string;
      lives: number;
      coins: number;
      score: number;
    }) => {
      this.livesText.setText(`LIVES: ${payload.lives}`);
      this.coinsText.setText(`COINS: ${payload.coins}`);
      this.scoreText.setText(`SCORE: ${payload.score}`);
      this.levelText.setText(`${payload.levelId} — ${payload.name}`);
      if (payload.hint) this.showBanner(payload.hint, 4800);
    };

    const onLivesChanged = (payload: { lives: number }) => {
      this.livesText.setText(`LIVES: ${payload.lives}`);
    };

    const onCoinsChanged = (payload: { coins: number }) => {
      this.coinsText.setText(`COINS: ${payload.coins}`);
    };

    const onScoreChanged = (payload: { score: number }) => {
      this.scoreText.setText(`SCORE: ${payload.score}`);
    };

    const onShardsChanged = (payload: { collected: number; total: number }) => {
      if (payload.total <= 0) {
        this.shardsText.setVisible(false);
        return;
      }
      this.shardsText.setVisible(true);
      const done = payload.collected >= payload.total;
      this.shardsText.setText(
        done
          ? `SHARDS: ${payload.collected}/${payload.total} (OPEN)`
          : `SHARDS: ${payload.collected}/${payload.total}`,
      );
      this.shardsText.setColor(done ? '#7ef2d0' : '#38bdf8');
    };

    const onDecodeChanged = (payload: { polarity: DecodePolarity }) => {
      const isDecoded = payload.polarity === 'decoded';
      this.polarityText.setText(
        isDecoded ? '[E] MODE: DECODED' : '[E] MODE: ENCRYPTED',
      );
      this.polarityText.setColor(isDecoded ? '#ff2a85' : '#00f0ff');
      this.polarityText.setBackgroundColor(isDecoded ? '#2b091cdd' : '#072630dd');
    };

    const onToast = (payload: { text: string }) => {
      this.showBanner(payload.text, 3200);
    };

    const onGuideHint = (payload: { speaker: string; text: string; isAi: boolean }) => {
      const accent = payload.isAi ? 0xff2a85 : 0x00f0ff;
      const accentHex = payload.isAi ? '#ff2a85' : '#00f0ff';
      panelBg.setStrokeStyle(2, accent, 0.95);
      this.guideSpeakerText
        .setText(`${payload.speaker} • [R] RETRY  [M] MUTE`)
        .setColor(accentHex);
      this.guideBodyText.setText(payload.text);
      this.guideContainer.setVisible(true);

      this.guideTimer?.destroy();
      this.guideTimer = this.time.delayedCall(7500, () => {
        this.guideContainer.setVisible(false);
      });
    };

    bus.on('level:started', onLevelStarted);
    bus.on('lives:changed', onLivesChanged);
    bus.on('coins:changed', onCoinsChanged);
    bus.on('score:changed', onScoreChanged);
    bus.on('shards:changed', onShardsChanged);
    bus.on('decode:changed', onDecodeChanged);
    bus.on('toast', onToast);
    bus.on('guide:hint', onGuideHint);

    this.events.once('shutdown', () => {
      bus.off('level:started', onLevelStarted);
      bus.off('lives:changed', onLivesChanged);
      bus.off('coins:changed', onCoinsChanged);
      bus.off('score:changed', onScoreChanged);
      bus.off('shards:changed', onShardsChanged);
      bus.off('decode:changed', onDecodeChanged);
      bus.off('toast', onToast);
      bus.off('guide:hint', onGuideHint);
      this.bannerTimer?.destroy();
      this.guideTimer?.destroy();
    });
  }

  private showBanner(text: string, durationMs: number): void {
    this.bannerText.setText(text).setVisible(true);
    this.bannerTimer?.destroy();
    this.bannerTimer = this.time.delayedCall(durationMs, () => {
      this.bannerText.setVisible(false);
    });
  }
}