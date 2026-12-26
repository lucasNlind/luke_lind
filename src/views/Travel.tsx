import { useState } from "react";
import { alpha, Box, Dialog, IconButton, ImageList, ImageListItem, ImageListItemBar, Typography } from "@mui/material";
import { X } from "lucide-react";

import {
    TRAVEL_GRID_ROW_HEIGHT,
    TRAVEL_PHOTOS,
    TravelPhoto,
    travelFullSize,
    travelPreview,
    travelThumbnail,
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
        <Box sx={{ display: 'flex', flexDirection: 'column' }}>
            <ImageList
                sx={{ width: '100%' }}
                variant="quilted"
                cols={4}
                rowHeight={TRAVEL_GRID_ROW_HEIGHT}
                >
                {TRAVEL_PHOTOS.map((photo) => (
                    <ImageListItem
                        key={photo.path}
                        cols={photo.cols}
                        rows={photo.rows}
                        role="button"
                        tabIndex={0}
                        aria-label={`View ${photo.title} full screen`}
                        onClick={() => open(photo)}
                        onKeyDown={(event) => {
                            if (event.key === 'Enter' || event.key === ' ') {
                                event.preventDefault();
                                open(photo);
                            }
                        }}
                        onMouseEnter={() => warmFullSize(photo)}
                        onFocus={() => warmFullSize(photo)}
                        sx={{
                            cursor: 'zoom-in',
                            '& .MuiImageListItemBar-root': {
                                opacity: 0,
                                transition: 'opacity 0.3s ease-in-out',
                            },
                            '&:hover .MuiImageListItemBar-root, &:focus-visible .MuiImageListItemBar-root': {
                                opacity: 1,
                            },
                            '&:focus-visible': {
                                outline: (theme) => `2px solid ${theme.palette.primary.main}`,
                                outlineOffset: '2px',
                            },
                            '& .MuiImageListItemBar-title': {
                                textAlign: 'center',
                                width: '100%'
                            }
                        }}
                    >
                        <img
                            src={travelThumbnail(photo, 1)}
                            srcSet={`${travelThumbnail(photo, 1)} 1x, ${travelThumbnail(photo, 2)} 2x`}
                            alt={photo.title}
                            decoding="async"
                        />
                        <ImageListItemBar
                            sx={{
                                background: 'rgba(0, 0, 0, 0.5)',
                                height: '100%',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center'
                            }}
                            title={photo.title}
                            position="bottom"
                        />
                    </ImageListItem>
                ))}
            </ImageList>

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
