export interface TravelPhoto {
    /** Cloudinary public path, everything after `/image/upload/`. */
    path: string;
    title: string;
    rows: number;
    cols: number;
}

const CLOUDINARY_UPLOAD_URL = 'https://res.cloudinary.com/dtmra6kqg/image/upload';

/** Height of one grid row in px. Grid columns are about the same width. */
export const TRAVEL_GRID_ROW_HEIGHT = 121;

/**
 * Builds a Cloudinary URL with transformations. Cloudinary ignores query-string parameters like
 * `?w=...`; resizing has to go in the path, right after `/upload/`.
 * - f_auto: serve WebP/AVIF to browsers that support them
 * - q_auto: let Cloudinary pick the smallest file that still looks right
 */
const cloudinaryUrl = (path: string, transformation: string) =>
    `${CLOUDINARY_UPLOAD_URL}/${transformation},f_auto,q_auto/${path}`;

/** A grid tile, cropped to the tile's shape around the most interesting part of the photo. */
export const travelThumbnail = (photo: TravelPhoto, dpr: 1 | 2) => {
    const width = TRAVEL_GRID_ROW_HEIGHT * photo.cols * dpr;
    const height = TRAVEL_GRID_ROW_HEIGHT * photo.rows * dpr;
    return cloudinaryUrl(photo.path, `c_fill,g_auto,w_${width},h_${height}`);
};

/** A small, uncropped preview shown blurred while the full-size photo loads. */
export const travelPreview = (photo: TravelPhoto) => cloudinaryUrl(photo.path, 'c_limit,w_480');

/** The full-screen version: the whole photo, uncropped, at most 2400px wide. */
export const travelFullSize = (photo: TravelPhoto) => cloudinaryUrl(photo.path, 'c_limit,w_2400');

export const TRAVEL_PHOTOS: TravelPhoto[] = [
    { path: 'v1739475065/JAMAICA_2_cx3qj4.jpg', title: 'Portland, Jamaica', rows: 3, cols: 2 },
    { path: 'v1739475077/SPLIT_CROATIA_2_pebtyn.jpg', title: 'Split, Croatia', rows: 4, cols: 2 },
    { path: 'v1739475081/KIRUNA_2_gzrk0x.jpg', title: 'Kiruna, Sweden', rows: 3, cols: 2 },
    { path: 'v1739475066/ARE_SWEDEN_iffbcg.png', title: 'Åre, Sweden', rows: 3, cols: 2 },
    { path: 'v1739475074/MADRID_SPAIN_3_nuatuy.jpg', title: 'Madrid, Spain', rows: 2, cols: 2 },
    { path: 'v1739475070/MADRID_SPAIN_2_geshy6.png', title: 'Madrid, Spain', rows: 2, cols: 2 },
    { path: 'v1739475070/MADRID_SPAIN_1_sgsozz.png', title: 'Madrid, Spain', rows: 2, cols: 2 },
    { path: 'v1739475078/SPLIT_CROATIA_1_hnag1l.jpg', title: 'Hvar, Croatia', rows: 1, cols: 2 },
    { path: 'v1739475068/JAMAICA_1_mtd4xm.jpg', title: 'Portland, Jamaica', rows: 2, cols: 3 },
    { path: 'v1739475082/SPLIT_CROATIA_3_pu7uhe.jpg', title: 'Split, Croatia', rows: 2, cols: 1 },
    { path: 'v1739475068/KIRUNA_1_q6vzfd.jpg', title: 'Kiruna, Sweden', rows: 2, cols: 4 },
    { path: 'v1739475074/BANFF_CANADA_2_ckrkt7.jpg', title: 'Banff, Canada', rows: 3, cols: 2 },
    { path: 'v1739475072/BANFF_CANADA_1_lbizlf.jpg', title: 'Banff, Canada', rows: 3, cols: 2 },
];

let preloaded = false;

/**
 * Starts downloading the grid thumbnails in the background, so the Travel page shows them
 * instantly. Called once when the site loads; only fetches the resolution this screen needs.
 */
export const preloadTravelThumbnails = () => {
    if (preloaded) return;
    preloaded = true;
    const dpr = window.devicePixelRatio > 1 ? 2 : 1;
    for (const photo of TRAVEL_PHOTOS) {
        const image = new Image();
        image.decoding = 'async';
        image.src = travelThumbnail(photo, dpr);
    }
};
