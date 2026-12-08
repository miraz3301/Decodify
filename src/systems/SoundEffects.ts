/**
 * Zero-dependency Web Audio synthesizer for retro platformer sound effects.
 * Safe in headless browsers and Node test runners.
 */
class SoundEffects {
    private ctx: AudioContext | null = null;
    private muted = false;

    isMuted(): boolean {
        return this.muted;
    }

    toggleMute(): boolean {
        this.muted = !this.muted;
        return this.muted;
    }

    private getContext(): AudioContext | null {
        if (this.muted || typeof window === 'undefined') return null;

        try {
            if (!this.ctx) {
                const AudioCtx =
                    window.AudioContext ||
                    (window as unknown as { webkitAudioContext?: typeof AudioContext })
                        .webkitAudioContext;
                if (!AudioCtx) return null;
                this.ctx = new AudioCtx();
            }
            if (this.ctx.state === 'suspended') {
                void this.ctx.resume();
            }
            return this.ctx;
        } catch {
            return null;
        }
    }

    private tone(
        type: OscillatorType,
        startFreq: number,
        endFreq: number,
        duration: number,
        volume = 0.1,
        delay = 0,
    ): void {
        const ctx = this.getContext();
        if (!ctx) return;

        try {
            const now = ctx.currentTime + delay;
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();

            osc.type = type;
            osc.frequency.setValueAtTime(startFreq, now);
            osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);

            gain.gain.setValueAtTime(volume, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

            osc.connect(gain);
            gain.connect(ctx.destination);

            osc.start(now);
            osc.stop(now + duration + 0.01);
        } catch {
            // Ignore audio errors in restricted environments
        }
    }

    playJump(): void {
        this.tone('square', 240, 520, 0.11, 0.07);
    }

    playDecode(isDecoded: boolean): void {
        if (isDecoded) {
            this.tone('triangle', 340, 680, 0.095, 0.12);
        } else {
            this.tone('triangle', 640, 320, 0.095, 0.12);
        }
    }

    playCoin(): void {
        this.tone('sine', 880, 920, 0.06, 0.09, 0);
        this.tone('sine', 1175, 1220, 0.11, 0.09, 0.055);
    }

    playShard(): void {
        this.tone('triangle', 523.25, 540, 0.08, 0.11, 0);
        this.tone('triangle', 659.25, 680, 0.08, 0.11, 0.07);
        this.tone('triangle', 1046.5, 1080, 0.18, 0.12, 0.14);
    }

    playStomp(): void {
        this.tone('square', 190, 75, 0.11, 0.11);
    }

    playSpring(): void {
        this.tone('sine', 260, 780, 0.18, 0.11);
    }

    playHurt(): void {
        this.tone('sawtooth', 240, 95, 0.18, 0.11);
    }

    playDeath(): void {
        this.tone('sawtooth', 330, 260, 0.12, 0.1, 0);
        this.tone('sawtooth', 260, 195, 0.12, 0.1, 0.11);
        this.tone('sawtooth', 195, 110, 0.22, 0.1, 0.22);
    }

    playWin(): void {
        this.tone('triangle', 523.25, 523.25, 0.09, 0.11, 0);
        this.tone('triangle', 659.25, 659.25, 0.09, 0.11, 0.09);
        this.tone('triangle', 783.99, 783.99, 0.09, 0.11, 0.18);
        this.tone('triangle', 1046.5, 1060, 0.26, 0.12, 0.27);
    }
}

export const sfx = new SoundEffects();