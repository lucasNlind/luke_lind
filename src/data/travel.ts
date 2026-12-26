export interface TravelPhoto {
    /** Cloudinary public path, everything after `/image/upload/`. */
    path: string;
    /** The Cloudinary account (cloud name) the photo is stored in. Defaults to DEFAULT_CLOUD. */
    cloud?: string;
    title: string;
    /** How many grid rows and columns (out of 4) the photo's tile spans. */
    rows: number;
    cols: number;
}

const DEFAULT_CLOUD = 'dtmra6kqg';

/** Height of one grid row in px. Grid columns are about the same width. */
export const TRAVEL_GRID_ROW_HEIGHT = 121;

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

/** A grid tile, cropped to the tile's shape around the most interesting part of the photo. */
export const travelThumbnail = (photo: TravelPhoto, dpr: 1 | 2) => {
    const width = TRAVEL_GRID_ROW_HEIGHT * photo.cols * dpr;
    const height = TRAVEL_GRID_ROW_HEIGHT * photo.rows * dpr;
    return cloudinaryUrl(photo, `c_fill,g_auto,w_${width},h_${height}`);
};

/** A small preview shown blurred while the full-size photo loads. */
export const travelPreview = (photo: TravelPhoto) => resized(photo, 480);

/** The full-screen version: the whole photo, at most 2400px wide. */
export const travelFullSize = (photo: TravelPhoto) => resized(photo, 2400);

export const TRAVEL_PHOTOS: TravelPhoto[] = [
    { path: 'v1739475065/JAMAICA_2_cx3qj4.jpg', title: 'Portland, Jamaica', rows: 3, cols: 2 },
    { path: 'v1739475077/SPLIT_CROATIA_2_pebtyn.jpg', title: 'Split, Croatia', rows: 4, cols: 2 },
    { path: 'v1739475081/KIRUNA_2_gzrk0x.jpg', title: 'Kiruna, Sweden', rows: 4, cols: 2 },
    { cloud: 'sqxgoivs', path: 'v1798294211/kyoto.png', title: 'Kyoto, Japan', rows: 2, cols: 2 },
    { path: 'v1739475082/SPLIT_CROATIA_3_pu7uhe.jpg', title: 'Split, Croatia', rows: 2, cols: 2 },
    { cloud: 'sqxgoivs', path: 'v1798232658/IMG_9715.jpg', title: 'Banff, Canada', rows: 3, cols: 2 },
    { cloud: 'sqxgoivs', path: 'v1798232657/IMG_7574.jpg', title: 'Madrid, Spain', rows: 2, cols: 2 },
    { path: 'v1739475074/BANFF_CANADA_2_ckrkt7.jpg', title: 'Banff, Canada', rows: 3, cols: 4 },
    { path: 'v1739475068/KIRUNA_1_q6vzfd.jpg', title: 'Kiruna, Sweden', rows: 1, cols: 4 },
    { path: 'v1739475078/SPLIT_CROATIA_1_hnag1l.jpg', title: 'Hvar, Croatia', rows: 3, cols: 4 },
    { cloud: 'sqxgoivs', path: 'v1798232648/IMG_3607.jpg', title: 'Mallorca, Spain', rows: 2, cols: 1 },
    { path: 'v1739475072/BANFF_CANADA_1_lbizlf.jpg', title: 'Banff, Canada', rows: 2, cols: 3 },
    { cloud: 'sqxgoivs', path: 'v1798232657/IMG_7559.jpg', title: 'Madrid, Spain', rows: 3, cols: 4 },
    // { path: 'v1739475074/MADRID_SPAIN_3_nuatuy.jpg', title: 'Madrid, Spain', rows: 2, cols: 2 },
    // { path: 'v1739475068/JAMAICA_1_mtd4xm.jpg', title: 'Portland, Jamaica', rows: 2, cols: 2 },
    // { path: 'v1739475070/MADRID_SPAIN_1_sgsozz.png', title: 'Madrid, Spain', rows: 2, cols: 2 },
    
];

let preloaded = false;

/**
 * Starts downloading the grid thumbnails in the background, so the Travel page shows them
 * instantly. Called once when the site loads; only fetches the resolution this screen needs.
 */
export const preloadTravelPhotos = () => {
    if (preloaded) return;
    preloaded = true;
    const dpr = window.devicePixelRatio > 1 ? 2 : 1;
    for (const photo of TRAVEL_PHOTOS) {
        const image = new Image();
        image.decoding = 'async';
        image.src = travelThumbnail(photo, dpr);
    }
};
