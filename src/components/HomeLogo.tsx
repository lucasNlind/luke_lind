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
    style?: CSSProperties;
}

const HomeLogo = ({ glitching, style }: HomeLogoProps) => {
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
        style={style}
        sx={{
            color: (theme) => theme.palette.mode === 'dark' ? theme.palette.common.white : theme.palette.common.black,
            '--glitch-color': (theme) => theme.palette.primary.main,
            '& rect': { fill: 'currentColor' },
            '& rect.glitch': {
                fill: 'var(--glitch-color)',
                animation: `${glitch} 0.3s steps(1, end)`,
            },
            '@media (prefers-reduced-motion: reduce)': {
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
