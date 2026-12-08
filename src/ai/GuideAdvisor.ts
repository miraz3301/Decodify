import { ask } from '@/ai/client';
import { bus } from '@/core/EventBus';

export interface GuideContext {
    levelId: string;
    levelName: string;
    deaths: number;
    shardsTotal: number;
}

const OFFLINE_HINTS: Record<string, string[]> = {
    '1-1': [
        'Jump off a cyan Encrypted block, then press [E] mid-air so magenta Decoded blocks solidify beneath you.',
        'Check the upper path before the exit—you need both Key Shards to unlock the goal gate.',
        'Tap [E] right at the peak of your jump for maximum landing margin on phased platforms.',
    ],
    '1-2': [
        'Bounce off the Spring [S] first, then press [E] near the top of your arc to land on the high Decoded ledge.',
        'Ride the moving platform across the pit and switch to Encrypted (cyan) before jumping to the next shard.',
        'Stomp patrolling Walkers from above for a free bounce boost, and grab all 3 Key Shards before reaching the exit.',
    ],
    '1-3': [
        'Across the spike trench, alternate your rhythm: jump -> press [E] -> land -> jump -> press [E].',
        'Use the central Spring [S] to reach the upper-middle Key Shard, then phase to Decoded (magenta) on the way down.',
        'Take your time on the final climb—all 4 Key Shards must be collected before the exit unlocks.',
    ],
};

const GENERIC_OFFLINE_HINTS = [
    'Press [E] mid-jump to swap solid blocks between cyan (Encrypted) and magenta (Decoded).',
    'Hold Jump longer for higher arcs, and collect every Key Shard to unlock the exit.',
];

let activeRequestId = 0;

function pickOfflineHint(levelId: string, deaths: number): string {
    const pool = OFFLINE_HINTS[levelId] ?? GENERIC_OFFLINE_HINTS;
    const index = Math.max(0, deaths - 2) % pool.length;
    return pool[index];
}

/**
 * Triggers the Decoder AI Guide after repeated deaths (deaths >= 2).
 * 1. Emits an instant offline fallback hint so the game never stalls.
 * 2. Asynchronously queries the configured LLM endpoint; if online, upgrades
 *    the dialogue banner with a live AI-tailored tip.
 */
export function requestDeathHint(ctx: GuideContext): void {
    if (ctx.deaths < 2) return;

    const requestId = ++activeRequestId;
    const offlineText = pickOfflineHint(ctx.levelId, ctx.deaths);

    // Instant offline fallback (zero latency, works 100% offline)
    bus.emit('guide:hint', {
        speaker: 'DECODER GUIDE',
        text: offlineText,
        isAi: false,
    });

    const prompt = [
        `Level: ${ctx.levelId} (${ctx.levelName})`,
        `Player deaths on this level: ${ctx.deaths}`,
        `Key Shards required to unlock exit: ${ctx.shardsTotal}`,
        `Mechanic: Pressing [E] switches solid blocks between Encrypted (cyan) and Decoded (magenta) mid-jump.`,
        `Give one short, encouraging, practical gameplay tip (max 110 characters, plain text only).`,
    ].join('\n');

    void ask(prompt, {
        system:
            'You are the Decoder AI Guide inside the 2D puzzle-platformer Decodify. Respond with a single concise gameplay hint under 110 characters. No markdown or quotes.',
        temperature: 0.6,
    }).then((aiReply) => {
        if (!aiReply || requestId !== activeRequestId) return;
        const clean = aiReply.replace(/\s+/g, ' ').trim().slice(0, 140);
        if (!clean) return;

        bus.emit('guide:hint', {
            speaker: 'DECODER AI GUIDE',
            text: clean,
            isAi: true,
        });
    });
}