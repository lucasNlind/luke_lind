import { CSSProperties, useEffect, useState } from "react";
import { keyframes } from "@emotion/react";
import { Box } from "@mui/material";

// Same artwork as assets/home-icon-black.svg, drawn inline so each square can be colored on its own.
const SQUARES = [
    { x: 0, y: 0, width: 14.72, height: 26 },
    { x: 17.28, y: 0, width: 14.72, height: 6.8421 },
    { x: 17.28, y: 8.89474, width: 14.72, height: 6.8421 },
    { x: 17.28, y: 20.5263, width: 14.72, height: 5.47368 },
];

// The collapsed variant, used as the desktop menu button: two identical horizontal bars, as
// thick as the logo's smallest bar and twice as wide, stacked and centered. They are the logo's top-right and
// bottom-right bars; the middle and tall bars wait hidden behind them, so when the logo builds
// they slide out from behind the pair.
const BAR = SQUARES[SQUARES.length - 1]; // the smallest bar sets the bars' thickness
const BAR_WIDTH = BAR.width * 2; // twice the smallest bar's width
const BAR_GAP = 4.4;
const BARS_X = (32 - BAR_WIDTH) / 2;
const TOP_BAR_Y = (26 - (BAR.height * 2 + BAR_GAP)) / 2;
const BOTTOM_BAR_Y = TOP_BAR_Y + BAR.height + BAR_GAP;
// Where each logo bar sits while collapsed: tall → behind the bottom bar, top-right → top bar,
// middle → behind the top bar, bottom-right → bottom bar.
const COLLAPSED_Y = [BOTTOM_BAR_Y, TOP_BAR_Y, TOP_BAR_Y, BOTTOM_BAR_Y];
const HIDDEN = [true, false, true, false];
const collapsedTransform = (index: number) => {
    const square = SQUARES[index];
    const scaleX = BAR_WIDTH / square.width;
    const scaleY = BAR.height / square.height;
    return `translate(${BARS_X - square.x * scaleX}px, ${COLLAPSED_Y[index] - square.y * scaleY}px) scale(${scaleX}, ${scaleY})`;
};

// Building: the two bars move into place first, then the middle bar, ending with the tall one.
const BUILD_DELAYS_MS = [120, 0, 50, 0];

// The squares are drawn in currentColor (black in light mode, white in dark mode), and the
// glitching square in --glitch-color (the theme's primary orange).
// A quick flicker before the square settles on orange, for the glitch feel.
const glitch = keyframes`
  0%, 30%, 60% { fill: var(--glitch-color); }
  15%, 45% { fill: currentColor; }
  100% { fill: var(--glitch-color); }
`;

interface HomeLogoProps {
    /** While true, one randomly chosen square is orange. */
    glitching: boolean;
    /** Show the collapsed menu-button variant instead of the logo. */
    collapsed?: boolean;
    className?: string;
    style?: CSSProperties;
}

const HomeLogo = ({ glitching, collapsed = false, className, style }: HomeLogoProps) => {
    const [glitchIndex, setGlitchIndex] = useState(() => Math.floor(Math.random() * SQUARES.length));

    // When a glitch ends, choose the square for the next one (never the same twice in a row),
    // so it's ready the moment the next hover starts.
    useEffect(() => {
        if (glitching) return;
        setGlitchIndex((previous) => {
            const next = Math.floor(Math.random() * SQUARES.length);
            return next === previous ? (next + 1) % SQUARES.length : next;
        });
    }, [glitching]);

    return (
    <Box
        component="svg"
        viewBox="0 0 32 26"
        aria-hidden="true"
        className={className}
        style={style}
        sx={{
            color: (theme) => theme.palette.mode === 'dark' ? theme.palette.common.white : theme.palette.common.black,
            '--glitch-color': (theme) => theme.palette.primary.main,
            overflow: 'visible',
            '& rect': {
                fill: 'currentColor',
                transformBox: 'view-box',
                transformOrigin: '0 0',
                // A slight overshoot, so the bars settle into place
                transition: 'transform 0.4s cubic-bezier(0.34, 1.3, 0.64, 1), opacity 0.2s ease',
            },
            ...Object.fromEntries(SQUARES.map((_, i) => [
                `& rect:nth-of-type(${i + 1})`,
                {
                    transform: collapsed ? collapsedTransform(i) : 'none',
                    // Hidden bars are fully transparent, so no edges peek out from behind the pair
                    opacity: collapsed && HIDDEN[i] ? 0 : 1,
                    // Stagger only while building; collapsing back happens all at once
                    transitionDelay: collapsed ? '0ms' : `${BUILD_DELAYS_MS[i]}ms`,
                },
            ])),
            '& rect.glitch': {
                fill: 'var(--glitch-color)',
                animation: `${glitch} 0.3s steps(1, end)`,
            },
            '@media (prefers-reduced-motion: reduce)': {
                '& rect': { transition: 'none' },
                '& rect.glitch': { animation: 'none' },
            },
        }}
    >
        {SQUARES.map((square, i) => (
            <rect key={i} {...square} className={glitching && i === glitchIndex ? 'glitch' : undefined} />
        ))}
    </Box>
    );
};

export default HomeLogo;
