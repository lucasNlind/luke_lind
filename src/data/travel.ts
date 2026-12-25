export interface TravelPhoto {
    /** Cloudinary public path, everything after `/image/upload/`. */
    path: string;
    /** The Cloudinary account (cloud name) the photo is stored in. Defaults to DEFAULT_CLOUD. */
    cloud?: string;
    title: string;
    /** The original's size in px, used to reserve space before it loads and to tell portrait from landscape. */
    width: number;
    height: number;
}

const DEFAULT_CLOUD = 'dtmra6kqg';

/** Square and landscape photos are cropped to at most this tall. Portrait photos use their full height. */
export const TRAVEL_FIXED_HEIGHT = '25rem';

export const isPortrait = (photo: TravelPhoto) => photo.height > photo.width;

/**
 * Builds a Cloudinary URL with transformations. Cloudinary ignores query-string parameters like
 * `?w=...`; resizing has to go in the path, right after `/upload/`.
 * - f_auto: serve WebP/AVIF to browsers that support them
 * - q_auto: let Cloudinary pick the smallest file that still looks right
 */
const cloudinaryUrl = (photo: TravelPhoto, transformation: string) =>
    `https://res.cloudinary.com/${photo.cloud ?? DEFAULT_CLOUD}/image/upload/${transformation},f_auto,q_auto/${photo.path}`;

/** The whole photo, uncropped, scaled down to at most `width` px wide. */
const resized = (photo: TravelPhoto, width: number) => cloudinaryUrl(photo, `c_limit,w_${width}`);

// Widths offered to the browser; it picks the smallest one that's sharp on the visitor's screen.
const WIDTHS = [480, 800, 1200, 1600];

/** Props for showing a photo in the page column (src, srcSet, sizes). */
export const travelImageSources = (photo: TravelPhoto) => ({
    src: resized(photo, 800),
    srcSet: WIDTHS.map((w) => `${resized(photo, w)} ${w}w`).join(', '),
    // The column is 90% of the screen on mobile and 35% from the md breakpoint (900px) up.
    sizes: '(min-width: 900px) 35vw, 90vw',
});

/** A small preview shown blurred while the full-size photo loads. */
export const travelPreview = (photo: TravelPhoto) => resized(photo, 480);

/** The full-screen version: the whole photo, at most 2400px wide. */
export const travelFullSize = (photo: TravelPhoto) => resized(photo, 2400);

export const TRAVEL_PHOTOS: TravelPhoto[] = [
    { path: 'v1739475068/KIRUNA_1_q6vzfd.jpg', title: 'Kiruna, Sweden', width: 4272, height: 1054 },
    { path: 'v1739475065/JAMAICA_2_cx3qj4.jpg', title: 'Portland, Jamaica', width: 1440, height: 1440 },
    { path: 'v1739475077/SPLIT_CROATIA_2_pebtyn.jpg', title: 'Split, Croatia', width: 2491, height: 3737 },
    { path: 'v1739475081/KIRUNA_2_gzrk0x.jpg', title: 'Kiruna, Sweden', width: 2848, height: 4272 },
    { path: 'v1739475074/MADRID_SPAIN_3_nuatuy.jpg', title: 'Madrid, Spain', width: 1515, height: 1515 },
    { path: 'v1739475078/SPLIT_CROATIA_1_hnag1l.jpg', title: 'Hvar, Croatia', width: 4129, height: 2752 },
    { path: 'v1739475068/JAMAICA_1_mtd4xm.jpg', title: 'Portland, Jamaica', width: 1408, height: 1408 },
    { path: 'v1739475082/SPLIT_CROATIA_3_pu7uhe.jpg', title: 'Split, Croatia', width: 4272, height: 2848 },
    { path: 'v1739475074/BANFF_CANADA_2_ckrkt7.jpg', title: 'Banff, Canada', width: 4077, height: 2718 },
    { path: 'v1739475072/BANFF_CANADA_1_lbizlf.jpg', title: 'Banff, Canada', width: 4272, height: 2848 },
    { cloud: 'sqxgoivs', path: 'v1798232658/IMG_9715.jpg', title: 'Banff, Canada', width: 2805, height: 4208 },
    { cloud: 'sqxgoivs', path: 'v1798232657/IMG_7574.jpg', title: 'Madrid, Spain', width: 4272, height: 2848 },
    { cloud: 'sqxgoivs', path: 'v1798232657/IMG_7559.jpg', title: 'Madrid, Spain', width: 4132, height: 2754 },
    { cloud: 'sqxgoivs', path: 'v1798232656/IMG_3750.jpg', title: 'Kyoto, Japan', width: 4272, height: 2848 },
    { cloud: 'sqxgoivs', path: 'v1798232648/IMG_3607.jpg', title: 'Mallorca, Spain', width: 2848, height: 4272 },
];

let preloaded = false;

/**
 * Starts downloading the photos in the background, so the Travel page shows them instantly.
 * Called once when the site loads. Uses the same srcset/sizes as the page, so the browser
 * fetches exactly the file it will show.
 */
export const preloadTravelPhotos = () => {
    if (preloaded) return;
    preloaded = true;
    for (const photo of TRAVEL_PHOTOS) {
        const { src, srcSet, sizes } = travelImageSources(photo);
        const image = new Image();
        image.decoding = 'async';
        image.sizes = sizes;
        image.srcset = srcSet;
        image.src = src;
    }
};
