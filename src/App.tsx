import { darkTheme, lightTheme } from "./theme/theme";
import { keyframes } from "@emotion/react";
import { ReactNode, useEffect, useRef, useState } from "react";
import { BookOpen, LibraryBig, Plane, AudioLines, LineSquiggle } from "lucide-react";
import { alpha, Box, CssBaseline, ThemeProvider, Typography, useMediaQuery } from "@mui/material";

import Home from "./views/Home";
import Books from "./views/Books";
import Music from "./views/Music";
import Design from "./views/Design";
import Travel from "./views/Travel";
import { preloadTravelPhotos } from "./data/travel";
import HomeLogo from "./components/HomeLogo";
import CursorSpray from "./components/CursorSpray";

enum View {
  HOME = 'HOME',
  BOOKS = 'BOOKS',
  TRAVEL = 'TRAVEL',
  MUSIC = 'MUSIC',
  DESIGN = 'DESIGN'
}

const menuIconStyle = { width: '1.25rem', height: '1.25rem', flexShrink: 0 };

// The extra page in the BookOpen icon flips from the right side, across the spine, to the left.
const pageTurn = keyframes`
  0% { transform: scaleX(1) skewY(0deg); opacity: 0; }
  10% { transform: scaleX(1) skewY(0deg); opacity: 1; }
  35% { transform: scaleX(0.3) skewY(-10deg); }
  50% { transform: scaleX(-0.3) skewY(10deg); }
  70% { transform: scaleX(-1) skewY(0deg); opacity: 1; }
  85%, 100% { transform: scaleX(-1) skewY(0deg); opacity: 0; }
`;

// LibraryBig: the right-hand book stands upright at rest and tips over onto the others on hover.
// It pivots on its bottom-left corner. 20.5deg is the tilt of the book in Lucide's artwork.
const BOOK_STAND_ANGLE = '20.5deg';
const bookThud = keyframes`
  0%, 100% { rotate: 0deg; }
  40% { rotate: 0deg; }
`;

// Design: the squiggle redraws itself. On hover it starts from its first 20% and draws the rest.
// The path is about 71 units long; a dash that long with an equal gap hides whatever is
// still "undrawn", and shrinking the offset reveals it from start to end.
const SQUIGGLE_LENGTH = 72;
const SQUIGGLE_START_SHOWN = 0.2;
const drawSquiggle = keyframes`
  from { stroke-dashoffset: ${SQUIGGLE_LENGTH * (1 - SQUIGGLE_START_SHOWN)}; }
  to { stroke-dashoffset: 0; }
`;

// Each bar of the AudioLines icon bounces on its own rhythm, like a live equalizer.
const equalizer = keyframes`
  0%, 100% { transform: scaleY(1); }
  20% { transform: scaleY(0.35); }
  45% { transform: scaleY(0.9); }
  70% { transform: scaleY(0.5); }
`;
const equalizerBars = [
  { duration: '0.9s', delay: '-0.2s' },
  { duration: '1.1s', delay: '-0.6s' },
  { duration: '0.8s', delay: '-0.1s' },
  { duration: '1.2s', delay: '-0.9s' },
  { duration: '0.95s', delay: '-0.4s' },
  { duration: '1.05s', delay: '-0.7s' },
];

// Switch between the two Books animations while experimenting.
const BOOKS_ICON: 'falling-book' | 'page-turn' = 'falling-book';

const booksIcon = BOOKS_ICON === 'falling-book'
  ? <LibraryBig className="nav-icon nav-icon--library" style={menuIconStyle} />
  : (
    <BookOpen className="nav-icon nav-icon--books" style={menuIconStyle}>
      {/* A copy of the right-hand page that turns over on hover */}
      <path className="book-page" strokeWidth={2.75} d="M12 5a5 5 0 0 1 4-2h4a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-4a5 5 0 0 0-4 2z" />
    </BookOpen>
  );

interface MenuItem {
  icon: ReactNode;
  label: string;
  view: View;
}

function App() {

  // Follow the operating system's light/dark setting, and update live when it changes.
  const prefersDarkMode = useMediaQuery('(prefers-color-scheme: dark)', { noSsr: true });
  const theme = prefersDarkMode ? darkTheme : lightTheme;
  const contentRef = useRef<HTMLDivElement>(null);
  const mainColumnRef = useRef<HTMLDivElement>(null);
  const [view, setView] = useState<View>(View.HOME);
  const [isScrolled, setIsScrolled] = useState(false);
  const [isScrollable, setIsScrollable] = useState(false);
  const [isHomeHovered, setIsHomeHovered] = useState(false);
  // Desktop only: the menu sits behind a single logo button until it's opened.
  const isDesktop = useMediaQuery(theme.breakpoints.up('md'), { noSsr: true });
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const menuTriggerRef = useRef<HTMLDivElement>(null);
  const menuGroupRef = useRef<HTMLDivElement>(null);

  // Close the open menu with Esc or a click anywhere outside it.
  useEffect(() => {
    if (!isMenuOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsMenuOpen(false);
        menuTriggerRef.current?.focus();
      }
    };
    const handlePointerDown = (event: PointerEvent) => {
      const target = event.target as Node;
      if (menuTriggerRef.current?.contains(target) || menuGroupRef.current?.contains(target)) return;
      setIsMenuOpen(false);
    };
    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('pointerdown', handlePointerDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('pointerdown', handlePointerDown);
    };
  }, [isMenuOpen]);

  const menuItems: MenuItem[] = [
    {
      // Desktop menu button: two short bars until hovered, then the rest of the logo builds
      // out from behind them. The glitch is saved for the open menu so the two effects don't overlap.
      icon: (
        <HomeLogo
          glitching={isHomeHovered && (!isDesktop || isMenuOpen)}
          collapsed={isDesktop && !isMenuOpen && !isHomeHovered}
          style={menuIconStyle}
        />
      ),
      label: 'Luke Lind',
      view: View.HOME
    },
    {
      icon: booksIcon,
      label: 'Books',
      view: View.BOOKS
    },
    {
      icon: <LineSquiggle className="nav-icon nav-icon--design" style={menuIconStyle} />,
      label: 'Design',
      view: View.DESIGN
    },
    {
      icon: <Plane className="nav-icon nav-icon--travel" style={menuIconStyle} />,
      label: 'Travel',
      view: View.TRAVEL
    },
    {
      icon: <AudioLines className="nav-icon nav-icon--music" style={menuIconStyle} />,
      label: 'Music',
      view: View.MUSIC
    }
  ];

  const isTrigger = (index: number) => index === 0 && isDesktop && !isMenuOpen;

  // Desktop: the logo opens the menu; choosing a page closes it again. Mobile: every item
  // simply switches page, as before.
  const selectMenuItem = (item: MenuItem, index: number) => {
    if (isTrigger(index)) {
      setIsMenuOpen(true);
      return;
    }
    setView(item.view);
    if (isDesktop) setIsMenuOpen(false);
  };

  const renderMenuItem = (item: MenuItem, index: number) => (
            <Box
              key={item.view}
              ref={index === 0 ? menuTriggerRef : undefined}
              role="button"
              tabIndex={0}
              aria-label={isTrigger(index) ? 'Open menu' : item.label}
              aria-expanded={index === 0 && isDesktop ? isMenuOpen : undefined}
              onKeyDown={(event) => {
                if (event.key === 'Enter' || event.key === ' ') {
                  event.preventDefault();
                  selectMenuItem(item, index);
                }
              }}
              sx={{
                display: 'inline-flex',
                alignItems: 'center',
                // Keep every label whole. With five items the menu can be wider than the
                // content column on smaller desktops, and then it extends past its right edge.
                flexShrink: 0,
                // The closed menu button is always fully visible
                opacity: view === item.view || isTrigger(index) ? 1 : 0.5,
                // Desktop: the other items fade and slide in one after another as the menu opens
                ...(index > 0 && {
                  '@media (min-width: 900px)': {
                    opacity: isMenuOpen ? (view === item.view ? 1 : 0.5) : 0,
                    translate: isMenuOpen ? '0 0' : '-0.5rem 0',
                    transition: `opacity 0.3s ease ${isMenuOpen ? 0.18 + index * 0.05 : 0}s, translate 0.35s cubic-bezier(0.22, 1, 0.36, 1) ${isMenuOpen ? 0.18 + index * 0.05 : 0}s, background-color 0.3s ease`,
                  },
                }),
                // Button look on hover. The padding is always there so nothing shifts on hover,
                // and the first item is pulled left so it stays lined up with the content below.
                // On mobile, the selected item gets wider sides to balance the rounded ends.
                padding: { xs: view === item.view ? '0.5rem 0.75rem' : '0.5rem', md: '0.375rem 0.75rem' },
                margin: { xs: '-0.5rem 0', md: '-0.375rem 0' },
                // Only the very first item (the logo). A :first-of-type rule would also match Books,
                // the first item inside the group, and pull it under the logo.
                ...(index === 0 && { ml: { xs: view === item.view ? '-0.75rem' : '-0.5rem', md: '-0.75rem' } }),
                borderRadius: '999px',
                backgroundColor: 'transparent',
                transition: 'opacity 0.3s ease, background-color 0.3s ease, padding 0.3s ease, margin 0.3s ease',
                WebkitTapHighlightColor: 'transparent',
                '& .nav-icon': {
                  transition: 'transform 0.3s ease',
                },
                '& .nav-icon--books .book-page': {
                  fill: theme.palette.background.default,
                  opacity: 0,
                  transformBox: 'view-box',
                  transformOrigin: '12px 12px',
                },
                '& .nav-icon--library path:nth-of-type(2)': {
                  transformBox: 'view-box',
                  transformOrigin: '17.6px 20.8px',
                  transform: `rotate(${BOOK_STAND_ANGLE})`,
                  // Standing back up when the cursor leaves
                  transition: 'transform 0.4s ease-out',
                },
                '& .nav-icon--music path': {
                  transformBox: 'fill-box',
                  transformOrigin: 'center',
                },
                '&:hover': {
                  opacity: 1,
                  cursor: 'pointer',
                  // No background on the closed desktop menu button; the logo build is its hover effect
                  backgroundColor: isTrigger(index)
                    ? 'transparent'
                    : alpha(theme.palette.grey[theme.palette.mode === 'dark' ? 800 : 100], 0.75),
                },
                // Default: a gentle lift for any icon without its own animation
                '&:hover .nav-icon': { transform: 'translateY(-2px)' },
                // Books: a page turns over instead of lifting
                '&:hover .nav-icon--books': { transform: 'none' },
                '&:hover .nav-icon--books .book-page': {
                  animation: `${pageTurn} 1.4s ease-in-out infinite`,
                },
                // Books (falling book): gravity pulls the book over, then it settles with a small bounce
                '&:hover .nav-icon--library': { transform: 'none' },
                '&:hover .nav-icon--library path:nth-of-type(2)': {
                  transform: 'rotate(0deg)',
                  transition: 'transform 0.35s cubic-bezier(0.55, 0, 1, 0.45)',
                  animation: `${bookThud} 0.25s ease-out 0.35s`,
                },
                // Travel: the plane takes off along its nose, up and to the right
                '&:hover .nav-icon--travel': { transform: 'translate(3px, -3px)' },
                // Music: the bars bounce like an equalizer instead of lifting
                '&:hover .nav-icon--music': { transform: 'none' },
                // Design: the squiggle draws itself instead of lifting
                '&:hover .nav-icon--design': { transform: 'none' },
                '&:hover .nav-icon--design path': {
                  strokeDasharray: SQUIGGLE_LENGTH,
                  animation: `${drawSquiggle} 0.7s cubic-bezier(0.45, 0, 0.25, 1) both`,
                },
                ...Object.fromEntries(equalizerBars.map((bar, i) => [
                  `&:hover .nav-icon--music path:nth-of-type(${i + 1})`,
                  { animation: `${equalizer} ${bar.duration} ease-in-out ${bar.delay} infinite` },
                ])),
                '@media (prefers-reduced-motion: reduce)': {
                  transition: 'none',
                  '& .nav-label': { transition: 'none' },
                  '& .nav-icon': { transition: 'none' },
                  '&:hover .nav-icon': { transform: 'none' },
                  '&:hover .nav-icon--design path': { animation: 'none', strokeDasharray: 'none' },
                  '&:hover .nav-icon--music path, &:hover .nav-icon--books .book-page, &:hover .nav-icon--library path': { animation: 'none' },
                  '& .nav-icon--library path:nth-of-type(2)': { transition: 'none' },
                },
              }}
              onClick={() => selectMenuItem(item, index)}
              onMouseEnter={item.view === View.HOME ? () => setIsHomeHovered(true) : undefined}
              onMouseLeave={item.view === View.HOME ? () => setIsHomeHovered(false) : undefined}
              // Keyboard focus builds the logo too, like hovering
              onFocus={item.view === View.HOME ? () => setIsHomeHovered(true) : undefined}
              onBlur={item.view === View.HOME ? () => setIsHomeHovered(false) : undefined}
            >
              {item.icon}
              {/* On mobile, only the selected item shows its label. Animating the grid column
                  between 0fr and 1fr slides the label open and closed at its natural width. */}
              <Box
                className="nav-label"
                sx={{
                  display: 'grid',
                  // Mobile: only the selected item shows its label. Desktop: labels show while the
                  // menu is open; the logo's "Luke Lind" slides out just after the logo reshapes.
                  gridTemplateColumns: { xs: view === item.view ? '1fr' : '0fr', md: isMenuOpen ? '1fr' : '0fr' },
                  opacity: { xs: view === item.view ? 1 : 0, md: isMenuOpen ? 1 : 0 },
                  transition: { xs: 'grid-template-columns 0.3s ease, opacity 0.3s ease', md: `grid-template-columns 0.4s cubic-bezier(0.22, 1, 0.36, 1) ${isMenuOpen ? '0.1s' : '0s'}, opacity 0.3s ease ${isMenuOpen ? '0.1s' : '0s'}` },
                }}
              >
                <Box sx={{ minWidth: 0, overflow: 'hidden' }}>
                  {/* The mobile line height matches the icon, so every item is the same height */}
                  <Typography
                    variant='body1'
                    sx={{ pl: '0.5rem', lineHeight: { xs: '1.25rem', md: 1.5 }, whiteSpace: 'nowrap' }}
                  >
                    {item.label}
                  </Typography>
                </Box>
              </Box>
            </Box>
  );

  // Scroll the content area with the mouse wheel or trackpad from anywhere on the page, not
  // only while the cursor is over it. Wheel events outside the content are passed on to it;
  // once it can't scroll any further that way, the page scrolls as normal.
  useEffect(() => {
    const handleWheel = (event: WheelEvent) => {
      const content = contentRef.current;
      const target = event.target as Element | null;
      if (!content || event.ctrlKey) return; // ctrlKey is a pinch-to-zoom gesture
      if (target?.closest?.('.MuiModal-root')) return; // e.g. the full-screen photo view
      if (content.contains(target)) return; // already scrolls natively

      const lineHeight = 16;
      const deltaY = event.deltaMode === WheelEvent.DOM_DELTA_LINE ? event.deltaY * lineHeight
        : event.deltaMode === WheelEvent.DOM_DELTA_PAGE ? event.deltaY * content.clientHeight
        : event.deltaY;
      const maxScroll = content.scrollHeight - content.clientHeight;
      const canScroll = deltaY < 0 ? content.scrollTop > 0 : content.scrollTop < maxScroll - 1;
      if (!deltaY || !canScroll) return;

      event.preventDefault();
      content.scrollTop += deltaY;
    };

    window.addEventListener('wheel', handleWheel, { passive: false });
    return () => window.removeEventListener('wheel', handleWheel);
  }, []);

  // Load the Travel photos in the background as soon as the site has loaded,
  // so they're already there when someone opens the Travel page.
  useEffect(() => {
    if (document.readyState === 'complete') {
      preloadTravelPhotos();
      return;
    }
    window.addEventListener('load', preloadTravelPhotos, { once: true });
    return () => window.removeEventListener('load', preloadTravelPhotos);
  }, []);

  useEffect(() => {
    const checkIfScrollable = () => {
      if (contentRef.current) {
        const hasScroll = contentRef.current.scrollHeight > contentRef.current.clientHeight;
        setIsScrollable(hasScroll);
      }
    };

    const handleScroll = () => {
      if (contentRef.current) {
        setIsScrolled(contentRef.current.scrollTop > 20); // Show after 20px of scroll
      }
    };

    // Reset scroll position when view changes
    if (contentRef.current) {
      contentRef.current.scrollTop = 0;
      setIsScrolled(false);
    }

    checkIfScrollable();
    // Add event listeners
    window.addEventListener('resize', checkIfScrollable);
    contentRef.current?.addEventListener('scroll', handleScroll);
    
    return () => {
      window.removeEventListener('resize', checkIfScrollable);
      contentRef.current?.removeEventListener('scroll', handleScroll);
    };
  }, [view]);

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline enableColorScheme />
      <CursorSpray
        color={theme.palette.text.primary}
        accentColor={theme.palette.primary.main}
        excludeRef={mainColumnRef}
      />

      <Box
        ref={mainColumnRef}
        sx={{ 
          height: '20rem',
          display: 'flex', 
          flexDirection: 'column', 
          width: { xs: '90%', md: '35%' },
          margin: { xs: '2rem auto 0 auto', md: '6rem auto 0 auto' },
        }}
      >
        {/* MENU ITEMS */}
        <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: { xs: '0.5rem', md: '1rem' } }}>
          {renderMenuItem(menuItems[0], 0)}
          {/* Desktop: the other items unfold from behind the logo button. Mobile: unchanged
              (display: contents keeps them as direct items of the row). */}
          <Box
            ref={menuGroupRef}
            inert={isDesktop && !isMenuOpen}
            sx={{
              display: { xs: 'contents', md: 'grid' },
              // Never squeeze the items: show every label whole once open
              flexShrink: 0,
              gridTemplateColumns: isMenuOpen ? '1fr' : '0fr',
              transition: `grid-template-columns 0.45s cubic-bezier(0.22, 1, 0.36, 1) ${isMenuOpen ? '0.12s' : '0s'}`,
              '@media (prefers-reduced-motion: reduce)': { transition: 'none' },
            }}
          >
            <Box
              sx={{
                display: { xs: 'contents', md: 'flex' },
                alignItems: 'center',
                gap: '1rem',
                minWidth: 0,
                overflow: 'hidden',
                // Room for the hover pills, which extend above and below each item
                py: '0.375rem',
                my: '-0.375rem',
              }}
            >
              {menuItems.slice(1).map((item, i) => renderMenuItem(item, i + 1))}
            </Box>
          </Box>
        </Box>

        {/* TITLE */}
        <Box sx={{ display: 'flex', flexDirection: 'column', m: { xs: '4rem 0 0 0', md: '5rem 0 0 0' } }}>
          <Box sx={{ display: 'inline-flex', alignItems: 'center', m: '0 0 2rem 0' }}>
              <HomeLogo glitching={false} style={{ width: '2rem', height: '2rem', margin: '0 1.25rem 0 0' }} />
              <Typography variant='h4'>{menuItems.find(item => item.view === view)?.label}</Typography>
          </Box>
          <Box sx={{ position: 'relative' }}>
            <Box
              ref={contentRef}
              sx={{ 
                maxHeight: { xs: '75vh', md: '65vh' },
                overflowY: 'auto',
                '&::-webkit-scrollbar': {
                display: 'none'
              },
              scrollbarWidth: 'none',
              '-ms-overflow-style': 'none',
            }}>
              {view === View.HOME && (<Home />)}
              {view === View.BOOKS && (<Books />)}
              {view === View.TRAVEL && (<Travel />)}
              {view === View.MUSIC && (<Music />)}
              {view === View.DESIGN && (<Design />)}
            </Box>
            {isScrolled && isScrollable && view !== View.TRAVEL && (
              <Box sx={{
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                height: '4rem',
                background: `linear-gradient(to top, ${alpha(theme.palette.background.default, 0)}, ${theme.palette.background.default})`,
                pointerEvents: 'none',
              }} />
            )}
            {isScrollable && view !== View.TRAVEL && (
              <Box sx={{
                left: 0,
                right: 0,
                bottom: 0,
                height: '4rem',
                position: 'absolute',
              pointerEvents: 'none',
                background: `linear-gradient(to bottom, ${alpha(theme.palette.background.default, 0)}, ${theme.palette.background.default})`,
              }} />
            )}
          </Box>
        </Box>

      </Box>

    </ThemeProvider>
  )
}

export default App
