import Phaser from 'phaser';
import { DEPTH } from '@/config/game';
import type { GameScene } from '@/scenes/GameScene';

/**
 * Collectible Key Shard. Collecting all shards in a level unlocks the Goal exit.
 */
export class KeyShard extends Phaser.Physics.Arcade.Image {
    declare body: Phaser.Physics.Arcade.StaticBody;
    private collected = false;

    constructor(scene: GameScene, x: number, y: number) {
        KeyShard.ensureTexture(scene);
        super(scene, x, y, 'key-shard');

        this.setDepth(DEPTH.items);
        scene.add.existing(this);
        scene.physics.add.existing(this, true);
        scene.groups?.shards?.add(this);

        scene.tweens.add({
            targets: this,
            y: y - 5,
            scaleX: 1.08,
            scaleY: 1.08,
            duration: 850,
            yoyo: true,
            repeat: -1,
            ease: 'Sine.easeInOut',
        });
    }

    collect(): boolean {
        if (this.collected) return false;
        this.collected = true;
        this.body.enable = false;
        this.setVisible(false);
        this.destroy();
        return true;
    }

    private static ensureTexture(scene: Phaser.Scene): void {
        if (scene.textures.exists('key-shard')) return;

        const g = scene.add.graphics();
        // Outer cyan glow diamond
        g.fillStyle(0x38bdf8, 1);
        g.fillPoints(
            [
                new Phaser.Geom.Point(16, 3),
                new Phaser.Geom.Point(27, 16),
                new Phaser.Geom.Point(16, 29),
                new Phaser.Geom.Point(5, 16),
            ],
            true,
        );
        // Inner bright core
        g.fillStyle(0xe0f2fe, 1);
        g.fillPoints(
            [
                new Phaser.Geom.Point(16, 8),
                new Phaser.Geom.Point(22, 16),
                new Phaser.Geom.Point(16, 24),
                new Phaser.Geom.Point(10, 16),
            ],
            true,
        );
        g.lineStyle(2, 0xffffff, 0.9);
        g.strokePoints(
            [
                new Phaser.Geom.Point(16, 3),
                new Phaser.Geom.Point(27, 16),
                new Phaser.Geom.Point(16, 29),
                new Phaser.Geom.Point(5, 16),
            ],
            true,
        );
        g.generateTexture('key-shard', 32, 32);
        g.destroy();
    }
}