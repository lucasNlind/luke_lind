import { createTheme, PaletteOptions, ThemeOptions } from '@mui/material';

// Colors shared by both modes. The primary orange stays the same in light and dark.
const sharedPalette: PaletteOptions = {
    success: {
        light: '#d3f3df',
        main: '#22c55e',
        dark: '#072713'
    },
    error: {
        light: '#FE5B4C',
        main: '#ff2100',
        dark: '#CC1A00',
    },
    warning: {
        light: '#ffb74d',
        main: '#ffa726',
        dark: '#f57c00'
    },
    primary: {
        light: '#ffd180',  // Lighter orange
        main: '#FF8800',   // Original orange
        dark: '#c17600'    // Darker orange
    },
    grey: {
        100: '#e8e8e8',
        200: '#d1d1d1',
        300: '#bababa',
        400: '#a3a3a3',
        500: '#8c8c8c',
        600: '#707070',
        700: '#545454',
        800: '#383838',
        900: '#1c1c1c',
    }
};

const fontFamily = ['Inter', 'serif'].join(',');

const typography: ThemeOptions['typography'] = {
    fontFamily,
    h1: {
        fontFamily,
        fontSize: '2.5rem', // 40px
        fontWeight: 500,
    },
    h2: {
        fontFamily,
        fontSize: '2rem', // 32px
        fontWeight: 500,
    },
    h3: {
        fontFamily,
        fontSize: '1.5rem', // 24px
        fontWeight: 500,
    },
    h4: {
        fontFamily,
        fontSize: '1.25rem', // 20px
        fontWeight: 500,
    },
    body1: {
        fontFamily,
        fontSize: '1rem', // 16px
    },
    body2: {
        fontFamily,
        fontSize: '1rem', // 16px
    },
    caption: {
        fontFamily,
        fontSize: '1rem', // 16px
    },
    subtitle1: {
        fontFamily,
        fontSize: '0.75rem', // 12px
    },
};

const createAppTheme = (mode: 'light' | 'dark') => createTheme({
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    shadows: Array(25).fill('none') as any,
    components: {
        MuiPaper: {
            styleOverrides: {
                root: {
                    boxShadow: mode === 'light'
                        ? 'rgba(0, 0, 0, 0.1) 0px 3px 25px 0px'
                        : 'rgba(39, 43, 47, 0.4) 0px 3px 25px 0px',
                },
            },
        },
    },
    palette: {
        ...sharedPalette,
        mode,
        ...(mode === 'dark' && {
            background: {
                default: '#1e1e1e',
                paper: '#272B2F',
            },
        }),
    },
    typography,
});

export const lightTheme = createAppTheme('light');
export const darkTheme = createAppTheme('dark');
