import { useState } from "react";
import { Box, Divider, Skeleton, Typography } from "@mui/material";

const SPOTIFY_EMBED_HEIGHT = 352;
const SPOTIFY_EMBED_RADIUS = '12px';

const Music = () => {
    const [isPlayerLoaded, setIsPlayerLoaded] = useState(false);

    return (
        <Box sx={{ display: 'flex', flexDirection: 'column' }}>
            <Typography variant='body1' sx={{ m: '0 0 1rem 0' }}>
                I also make music. It's actually not terrible, check it out:
            </Typography>
            <Divider sx={{ m: '0 0 1.5rem 0' }} />
            {/* Same height as the player, so nothing shifts when it finishes loading */}
            <Box sx={{ position: 'relative', height: SPOTIFY_EMBED_HEIGHT }}>
                {!isPlayerLoaded && (
                    <Skeleton
                        variant='rectangular'
                        animation='wave'
                        width='100%'
                        height={SPOTIFY_EMBED_HEIGHT}
                        sx={{ position: 'absolute', inset: 0, borderRadius: SPOTIFY_EMBED_RADIUS }}
                    />
                )}
                <iframe
                    title='Spotify player'
                    style={{
                        display: 'block',
                        borderRadius: SPOTIFY_EMBED_RADIUS,
                        opacity: isPlayerLoaded ? 1 : 0,
                        transition: 'opacity 0.3s ease',
                    }}
                    src="https://open.spotify.com/embed/album/1CF9sz7WrQuxBYifLWLBNJ?utm_source=generator"
                    width="100%"
                    height={SPOTIFY_EMBED_HEIGHT}
                    frameBorder="0"
                    allowFullScreen={true}
                    allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
                    loading="lazy"
                    onLoad={() => setIsPlayerLoaded(true)}
                />
            </Box>
        </Box>
    )
}

export default Music;
