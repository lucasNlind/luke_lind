import { useState } from "react";
import { alpha, Box, Dialog, IconButton, Typography } from "@mui/material";
import { X } from "lucide-react";

import {
    TRAVEL_FIXED_HEIGHT,
    TRAVEL_PHOTOS,
    TravelPhoto,
    isPortrait,
    travelFullSize,
    travelImageSources,
    travelPreview,
} from "../data/travel";

// Start fetching the full-size photo as soon as someone shows interest (hover or focus),
// so it's usually ready by the time they click.
const warmFullSize = (photo: TravelPhoto) => {
    for (const src of [travelPreview(photo), travelFullSize(photo)]) {
        const image = new Image();
        image.src = src;
    }
};

const Travel = () => {
    const [openPhoto, setOpenPhoto] = useState<TravelPhoto | null>(null);
    const [isFullSizeLoaded, setIsFullSizeLoaded] = useState(false);

    const open = (photo: TravelPhoto) => {
        setIsFullSizeLoaded(false);
        setOpenPhoto(photo);
    };

    return (
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: '2rem', pb: '2rem' }}>
            {TRAVEL_PHOTOS.map((photo) => {
                const aspectRatio = photo.width / photo.height;
                return (
                    <Box component="figure" key={photo.path} sx={{ m: 0 }}>
                        <Box
                            component="img"
                            {...travelImageSources(photo)}
                            alt={photo.title}
                            decoding="async"
                            role="button"
                            tabIndex={0}
                            aria-label={`View ${photo.title} full screen`}
                            onClick={() => open(photo)}
                            onKeyDown={(event: React.KeyboardEvent) => {
                                if (event.key === 'Enter' || event.key === ' ') {
                                    event.preventDefault();
                                    open(photo);
                                }
                            }}
                            onMouseEnter={() => warmFullSize(photo)}
                            onFocus={() => warmFullSize(photo)}
                            sx={{
                                display: 'block',
                                // Reserve the photo's exact shape before it loads, so nothing jumps.
                                aspectRatio: `${aspectRatio}`,
                                height: 'auto',
                                width: '100%',
                                // Every photo spans the full column width. Portrait photos show at
                                // their full height. Square and landscape photos are capped at a fixed
                                // height and cropped to fill it, centered; very wide ones that are
                                // already shorter than the cap show uncropped.
                                maxHeight: isPortrait(photo) ? 'none' : TRAVEL_FIXED_HEIGHT,
                                objectFit: 'cover',
                                objectPosition: 'center',
                                borderRadius: '4px',
                                cursor: 'zoom-in',
                                '&:focus-visible': {
                                    outline: (theme) => `2px solid ${theme.palette.primary.main}`,
                                    outlineOffset: '2px',
                                },
                            }}
                        />
                        <Typography component="figcaption" variant="body2" color="text.secondary" sx={{ mt: '0.5rem', fontSize: '0.875rem' }}>
                            {photo.title}
                        </Typography>
                    </Box>
                );
            })}

            {/* Full-screen view. Click anywhere, press Esc or use the close button to dismiss. */}
            <Dialog
                fullScreen
                open={!!openPhoto}
                onClose={() => setOpenPhoto(null)}
                aria-label={openPhoto?.title}
                // Sit above the cursor spray layer
                sx={{ zIndex: 10000 }}
                // A see-through, blurred version of the page's own background (light or dark), so
                // opening a photo doesn't flash to black.
                slotProps={{
                    paper: {
                        sx: {
                            bgcolor: (theme) => alpha(theme.palette.background.default, 0.6),
                            backgroundImage: 'none',
                            backdropFilter: 'blur(16px)',
                            WebkitBackdropFilter: 'blur(16px)',
                        },
                    },
                }}
            >
                {openPhoto && (
                    <Box
                        onClick={() => setOpenPhoto(null)}
                        sx={{
                            position: 'relative',
                            width: '100%',
                            height: '100%',
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: '1rem',
                            p: { xs: '3.5rem 1rem 1.5rem', md: '3.5rem 4rem 2rem' },
                            cursor: 'zoom-out',
                        }}
                    >
                        <IconButton
                            aria-label="Close"
                            onClick={() => setOpenPhoto(null)}
                            sx={{ position: 'absolute', top: '0.75rem', right: '0.75rem', color: 'text.primary' }}
                        >
                            <X />
                        </IconButton>
                        <Box sx={{ position: 'relative', flex: 1, minHeight: 0, width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            {/* A small blurred preview shows right away while the sharp version loads on top */}
                            {!isFullSizeLoaded && (
                                <img
                                    src={travelPreview(openPhoto)}
                                    alt=""
                                    style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain', filter: 'blur(8px)', position: 'absolute' }}
                                />
                            )}
                            <img
                                src={travelFullSize(openPhoto)}
                                alt={openPhoto.title}
                                onLoad={() => setIsFullSizeLoaded(true)}
                                style={{
                                    maxWidth: '100%',
                                    maxHeight: '100%',
                                    objectFit: 'contain',
                                    opacity: isFullSizeLoaded ? 1 : 0,
                                    transition: 'opacity 0.3s ease',
                                }}
                            />
                        </Box>
                        <Typography variant="body1" sx={{ color: 'text.primary' }}>
                            {openPhoto.title}
                        </Typography>
                    </Box>
                )}
            </Dialog>
        </Box>
    )
}

export default Travel;
