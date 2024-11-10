import { PLACEHOLDER_WATCH_IMAGE } from '../constants/images';

export const base64ToImageUrl = (base64String) => {
    if (!base64String) return PLACEHOLDER_WATCH_IMAGE;
    try {
        return `data:image/png;base64,${base64String}`;
    } catch (error) {
        console.error('Error converting base64 to image URL:', error);
        return PLACEHOLDER_WATCH_IMAGE;
    }
};