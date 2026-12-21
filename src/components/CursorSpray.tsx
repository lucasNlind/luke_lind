import { RefObject, useEffect, useRef } from "react";

// Mostly symbols, with some letters and digits mixed in.
const GLYPHS = '#$%&*+=-~^:;!?/\\|<>[]{}()@#%*+=/\\<>~:;ABCDEFGHJKLMNPRSTUVWXYZ0123456789';

// Tuning, in pixels and seconds. The physics are modeled on the particle trail at nooks.ai:
// particles spawn along the path the cursor travels (more movement = more particles), get
// pushed backwards along the direction of travel, then slow down, drift and fade out.
// Every few particles, a small burst of "sparks" sprays out in all directions.
const SETTINGS = {
    spawnPerPixel: 0.18,  // particles per pixel the cursor moves
    maxSpawnPerFrame: 40,
    maxParticles: 900,
    wake: 0.25,           // share of the cursor's speed that pushes particles backwards
    maxCursorSpeed: 3000, // px/s; caps the wake on very fast flicks
    jitter: 100,          // px/s of random sideways velocity
    spread: 16,           // px of random offset from the cursor's path
    lift: -30,            // px/s of upward drift
    gravity: 120,         // px/s² pulling particles down
    drag: 0.96,           // velocity kept per 60fps frame (±dragSpread)
    dragSpread: 0.02,
    lifeMin: 0.5,         // seconds
    lifeMax: 1.25,
    sparkEvery: 5,        // a spark burst after every N trail particles
    sparkBurst: 12,
    sparkSpeed: 270,      // px/s
    sparkLifeMin: 0.35,
    sparkLifeMax: 0.75,
    fontSizeMin: 11,      // px
    fontSizeMax: 17,
    gridSize: 12,         // px; particles snap to a grid like characters on a terminal
    glyphChangeRate: 6,   // times per second a particle swaps to a new character
    accentChance: 1,    // share of characters drawn in the accent color (0 to 1)
    excludePadding: 24,   // px of clear space kept around the excluded content
};

const FONT_FAMILY = "'VT323', 'IBM Plex Mono', ui-monospace, Menlo, monospace";

interface Particle {
    x: number;
    y: number;
    vx: number;
    vy: number;
    life: number;
    maxLife: number;
    drag: number;
    size: number;
    glyph: string;
    isAccent: boolean;
}

const randomGlyph = () => GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
const randomBetween = (min: number, max: number) => min + Math.random() * (max - min);

interface Rect {
    left: number;
    top: number;
    right: number;
    bottom: number;
}

// The area covered by an element and its direct children (children can overflow a fixed-height
// parent), grown by the padding.
const measureExcludedArea = (element: HTMLElement | null, padding: number): Rect | null => {
    if (!element) return null;
    const rects = [element, ...Array.from(element.children)].map((el) => el.getBoundingClientRect());
    return {
        left: Math.min(...rects.map((r) => r.left)) - padding,
        top: Math.min(...rects.map((r) => r.top)) - padding,
        right: Math.max(...rects.map((r) => r.right)) + padding,
        bottom: Math.max(...rects.map((r) => r.bottom)) + padding,
    };
};

const isInside = (rect: Rect | null, x: number, y: number) =>
    !!rect && x >= rect.left && x <= rect.right && y >= rect.top && y <= rect.bottom;

interface CursorSprayProps {
    color: string;
    /** Randomly used for some of the characters; see SETTINGS.accentChance. */
    accentColor: string;
    /** Content the characters must never appear over. They only show in the space around it. */
    excludeRef?: RefObject<HTMLElement | null>;
}

/**
 * A full-screen layer that sprays terminal characters out from the mouse as it moves.
 * It only runs for mouse pointers and is turned off for people who prefer reduced motion.
 */
const CursorSpray = ({ color, accentColor, excludeRef }: CursorSprayProps) => {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const colorsRef = useRef({ color, accentColor });
    colorsRef.current = { color, accentColor };

    useEffect(() => {
        const canvas = canvasRef.current;
        const ctx = canvas?.getContext('2d');
        if (!canvas || !ctx) return;

        const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
        const particles: Particle[] = [];
        let pointer: { x: number; y: number } | null = null;
        let anchor: { x: number; y: number } | null = null;
        let pending = 0;
        let emitted = 0;
        let frame = 0;
        let lastTime = 0;
        let excluded: Rect | null = null;

        const resize = () => {
            const dpr = window.devicePixelRatio || 1;
            canvas.width = window.innerWidth * dpr;
            canvas.height = window.innerHeight * dpr;
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        };

        const addParticle = (p: Omit<Particle, 'drag' | 'size' | 'glyph' | 'isAccent' | 'maxLife'>) => {
            if (particles.length >= SETTINGS.maxParticles) particles.shift();
            particles.push({
                ...p,
                maxLife: p.life,
                drag: SETTINGS.drag + (Math.random() - 0.5) * 2 * SETTINGS.dragSpread,
                size: randomBetween(SETTINGS.fontSizeMin, SETTINGS.fontSizeMax),
                glyph: randomGlyph(),
                isAccent: Math.random() < SETTINGS.accentChance,
            });
        };

        const sparks = (x: number, y: number) => {
            for (let i = 0; i < SETTINGS.sparkBurst; i++) {
                const angle = Math.random() * Math.PI * 2;
                const speed = SETTINGS.sparkSpeed * (0.4 + Math.random());
                addParticle({
                    x, y,
                    vx: Math.cos(angle) * speed,
                    vy: Math.sin(angle) * speed + SETTINGS.lift,
                    life: randomBetween(SETTINGS.sparkLifeMin, SETTINGS.sparkLifeMax),
                });
            }
        };

        // Spawn particles along the path from the last cursor position to the current one.
        const emit = (dt: number) => {
            if (!pointer || !anchor) return;
            const dx = pointer.x - anchor.x;
            const dy = pointer.y - anchor.y;
            const distance = Math.hypot(dx, dy);
            if (!distance) return;

            pending += distance * SETTINGS.spawnPerPixel;
            const count = Math.min(Math.floor(pending), SETTINGS.maxSpawnPerFrame);
            if (count < 1) return;
            pending = Math.min(pending - count, 1);

            const speed = Math.min(distance / dt, SETTINGS.maxCursorSpeed);
            const dirX = dx / distance;
            const dirY = dy / distance;

            for (let i = 0; i < count; i++) {
                const t = (i + 1) / count;
                const x = anchor.x + dx * t + (Math.random() - 0.5) * SETTINGS.spread;
                const y = anchor.y + dy * t + (Math.random() - 0.5) * SETTINGS.spread;
                // Nothing spawns over the content, only in the margins around it.
                if (isInside(excluded, x, y)) continue;
                addParticle({
                    x, y,
                    vx: -dirX * speed * SETTINGS.wake + (Math.random() - 0.5) * SETTINGS.jitter,
                    vy: -dirY * speed * SETTINGS.wake + (Math.random() - 0.5) * SETTINGS.jitter + SETTINGS.lift,
                    life: randomBetween(SETTINGS.lifeMin, SETTINGS.lifeMax),
                });
                if (++emitted % SETTINGS.sparkEvery === 0) sparks(x, y);
            }
            anchor = { ...pointer };
        };

        const tick = (time: number) => {
            const dt = Math.min(lastTime ? (time - lastTime) / 1000 : 1 / 60, 1 / 30);
            lastTime = time;

            // Measured every frame, so it follows layout changes like switching pages or scrolling.
            excluded = measureExcludedArea(excludeRef?.current ?? null, SETTINGS.excludePadding);

            emit(dt);

            ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

            // Cut the content area out of the canvas, so characters that drift toward it vanish
            // at its edge instead of drawing over it.
            ctx.save();
            if (excluded) {
                ctx.beginPath();
                ctx.rect(0, 0, window.innerWidth, window.innerHeight);
                ctx.rect(excluded.left, excluded.top, excluded.right - excluded.left, excluded.bottom - excluded.top);
                ctx.clip('evenodd');
            }
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';

            const grid = SETTINGS.gridSize;
            for (let i = particles.length - 1; i >= 0; i--) {
                const p = particles[i];
                p.life -= dt;
                if (p.life <= 0) {
                    particles.splice(i, 1);
                    continue;
                }
                const keep = Math.pow(p.drag, dt * 60);
                p.vy += SETTINGS.gravity * dt;
                p.vx *= keep;
                p.vy *= keep;
                p.x += p.vx * dt;
                p.y += p.vy * dt;
                if (Math.random() < SETTINGS.glyphChangeRate * dt) p.glyph = randomGlyph();

                ctx.fillStyle = p.isAccent ? colorsRef.current.accentColor : colorsRef.current.color;
                ctx.globalAlpha = p.life / p.maxLife;
                ctx.font = `${Math.round(p.size)}px ${FONT_FAMILY}`;
                ctx.fillText(p.glyph, Math.round(p.x / grid) * grid, Math.round(p.y / grid) * grid);
            }
            ctx.globalAlpha = 1;
            ctx.restore();

            // Stop the loop once everything has faded and the cursor is still.
            const cursorMoving = pointer && anchor && (pointer.x !== anchor.x || pointer.y !== anchor.y);
            if (particles.length || cursorMoving) {
                frame = requestAnimationFrame(tick);
            } else {
                frame = 0;
                lastTime = 0;
            }
        };

        const handlePointerMove = (event: PointerEvent) => {
            if (event.pointerType !== 'mouse' || reducedMotion.matches) return;
            pointer = { x: event.clientX, y: event.clientY };
            if (!anchor) anchor = { ...pointer };
            if (!frame) frame = requestAnimationFrame(tick);
        };

        // Don't draw a streak from wherever the cursor left to wherever it comes back.
        const handlePointerLeave = () => {
            pointer = null;
            anchor = null;
            pending = 0;
        };

        resize();
        window.addEventListener('resize', resize);
        window.addEventListener('pointermove', handlePointerMove, { passive: true });
        document.documentElement.addEventListener('pointerleave', handlePointerLeave);

        return () => {
            cancelAnimationFrame(frame);
            window.removeEventListener('resize', resize);
            window.removeEventListener('pointermove', handlePointerMove);
            document.documentElement.removeEventListener('pointerleave', handlePointerLeave);
        };
    }, [excludeRef]);

    return (
        <canvas
            ref={canvasRef}
            aria-hidden="true"
            style={{
                position: 'fixed',
                inset: 0,
                width: '100vw',
                height: '100vh',
                pointerEvents: 'none',
                zIndex: 9999,
            }}
        />
    );
};

export default CursorSpray;
