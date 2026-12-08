import Phaser from 'phaser';
import { DEPTH, GAME } from '@/config/game';
import { TEX } from '@/core/textures';
import type { GameScene } from '@/scenes/GameScene';

/**
 * The exit. Its origin is at the bottom so it always stands on the floor of
 * the tile it was placed in. Remains locked while Key Shards remain uncollected.
 */
export class Goal extends Phaser.Physics.Arcade.Image {
  declare body: Phaser.Physics.Arcade.StaticBody;
  private locked = false;
  private lockBadge?: Phaser.GameObjects.Text;

  constructor(scene: GameScene, x: number, y: number) {
    super(scene, x, y, TEX.goal);
    this.setOrigin(0.5, 1);
    this.y = y + GAME.TILE_SIZE / 2;
    this.setDepth(DEPTH.items);
    scene.add.existing(this);
    scene.physics.add.existing(this, true);

    this.lockBadge = scene.add
      .text(this.x, this.y - this.height - 10, 'LOCKED', {
        fontFamily: 'monospace',
        fontSize: '11px',
        color: '#38bdf8',
        backgroundColor: '#0b1020dd',
        padding: { x: 5, y: 2 },
      })
      .setOrigin(0.5, 1)
      .setDepth(DEPTH.items + 1)
      .setVisible(false);

    scene.tweens.add({
      targets: this,
      scaleX: 1.04,
      duration: 1200,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });
  }

  setLocked(locked: boolean, remaining = 0): void {
    this.locked = locked;
    if (locked) {
      this.setAlpha(0.38);
      this.setTint(0x64748b);
      this.lockBadge?.setText(`LOCKED (${remaining})`).setVisible(true);
    } else {
      this.setAlpha(1);
      this.clearTint();
      this.lockBadge?.setVisible(false);
    }
  }

  isLocked(): boolean {
    return this.locked;
  }

  override destroy(fromScene?: boolean): void {
    this.lockBadge?.destroy();
    super.destroy(fromScene);
  }
}