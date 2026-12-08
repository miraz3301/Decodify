import Phaser from 'phaser';
import { DEPTH } from '@/config/game';
import { bus } from '@/core/EventBus';
import { TEX } from '@/core/textures';
import { sfx } from '@/systems/SoundEffects';
import type { LevelManager } from '@/systems/LevelManager';
import type { DecodePolarity } from '@/types';

/** Generates procedural neon textures for Encrypted and Decoded blocks if missing. */
export function ensureDecodeTextures(scene: Phaser.Scene): void {
    if (!scene.textures.exists('tile-encrypted')) {
        const g = scene.add.graphics();
        g.fillStyle(0x072630, 1);
        g.fillRect(0, 0, 32, 32);
        g.lineStyle(2, 0x00f0ff, 1);
        g.strokeRect(1, 1, 30, 30);
        g.lineStyle(1, 0x00f0ff, 0.5);
        g.strokeRect(6, 6, 20, 20);
        g.lineBetween(6, 16, 26, 16);
        g.generateTexture('tile-encrypted', 32, 32);
        g.destroy();
    }

    if (!scene.textures.exists('tile-decoded')) {
        const g = scene.add.graphics();
        g.fillStyle(0x2b091c, 1);
        g.fillRect(0, 0, 32, 32);
        g.lineStyle(2, 0xff2a85, 1);
        g.strokeRect(1, 1, 30, 30);
        g.lineStyle(1, 0xff2a85, 0.55);
        g.strokePoints(
            [
                new Phaser.Geom.Point(16, 6),
                new Phaser.Geom.Point(26, 16),
                new Phaser.Geom.Point(16, 26),
                new Phaser.Geom.Point(6, 16),
            ],
            true,
        );
        g.generateTexture('tile-decoded', 32, 32);
        g.destroy();
    }
}

export class DecodeSystem {
    polarity: DecodePolarity = 'encrypted';

    /** Static bodies currently phased out because the player overlapped them on switch. */
    private gracePhased = new Set<Phaser.GameObjects.GameObject>();

    constructor(
        private scene: Phaser.Scene,
        private level: LevelManager,
    ) { }

    /** Switches between 'encrypted' and 'decoded', triggers VFX/SFX, and notifies HUD. */
    toggle(player: Phaser.Physics.Arcade.Sprite): void {
        this.polarity = this.polarity === 'encrypted' ? 'decoded' : 'encrypted';
        this.gracePhased.clear();

        // Prevent trapping the player if they toggle while inside a newly solid block
        const activeGroup =
            this.polarity === 'encrypted' ? this.level.encrypted : this.level.decoded;
        const playerBounds = player.getBounds();

        for (const child of activeGroup.getChildren()) {
            const rect = child as Phaser.GameObjects.Rectangle;
            if (Phaser.Geom.Intersects.RectangleToRectangle(playerBounds, rect.getBounds())) {
                this.gracePhased.add(child);
            }
        }

        this.syncVisuals();
        this.playSwitchEffects(player.x, player.y);
        bus.emit('decode:changed', { polarity: this.polarity });
    }

    /** Called every frame in GameScene.update() to solidify grace-phased blocks once exited. */
    update(player: Phaser.Physics.Arcade.Sprite): void {
        if (this.gracePhased.size === 0) return;

        const playerBounds = player.getBounds();
        for (const child of Array.from(this.gracePhased)) {
            const rect = child as Phaser.GameObjects.Rectangle;
            if (!Phaser.Geom.Intersects.RectangleToRectangle(playerBounds, rect.getBounds())) {
                this.gracePhased.delete(child);
            }
        }
    }

    /** Used by Arcade physics collider processCallback. */
    canCollide(bodyObj: unknown, kind: DecodePolarity): boolean {
        if (this.polarity !== kind) return false;
        return !this.gracePhased.has(bodyObj as Phaser.GameObjects.GameObject);
    }

    /** Updates block opacity to show which polarity is currently solid vs. ghosted. */
    syncVisuals(): void {
        const encryptedSolid = this.polarity === 'encrypted';

        for (const sprite of this.level.encryptedSprites) {
            sprite.setAlpha(encryptedSolid ? 1 : 0.22);
        }
        for (const sprite of this.level.decodedSprites) {
            sprite.setAlpha(encryptedSolid ? 0.22 : 1);
        }
    }

    private playSwitchEffects(x: number, y: number): void {
        const isDecoded = this.polarity === 'decoded';

        // 1. Polarity-tinted camera flash
        if (isDecoded) {
            this.scene.cameras.main.flash(110, 255, 42, 133, false);
        } else {
            this.scene.cameras.main.flash(110, 0, 240, 255, false);
        }

        // 2. Particle burst using the starter's particle texture
        const tint = isDecoded ? 0xff2a85 : 0x00f0ff;
        const emitter = this.scene.add.particles(x, y, TEX.particle, {
            speed: { min: 50, max: 160 },
            angle: { min: 0, max: 360 },
            lifespan: 300,
            scale: { start: 0.85, end: 0 },
            alpha: { start: 0.95, end: 0 },
            tint,
            emitting: false,
        });
        emitter.setDepth(DEPTH.effects);
        emitter.explode(10);
        this.scene.time.delayedCall(450, () => emitter.destroy());

        // 3. Procedural Web Audio chirp
        sfx.playDecode(isDecoded);
    }
}