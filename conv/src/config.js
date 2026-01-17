// Configuration settings
export const API_BASE_URL = '/api';

export const getImagePath = (path) => {
    if (!path) return 'https://placehold.co/600x400?text=No+Image';
    if (path.startsWith('http')) return path;
    
    // For local files without slashes, check if it's a known static asset or needs serve-media
    if (!path.includes('/')) {
        // Known static assets in the root public folder
        const staticAssets = ['logoc.png', 'favicon.ico'];
        if (staticAssets.includes(path)) {
            return `/${path}`;
        }
        return `/serve-media.php?type=hero_slide&file=${encodeURIComponent(path)}`;
    }

    const cleanPath = path.replace(/^\//, '');
    if (cleanPath.startsWith('assets/')) return `/${cleanPath}`;
    if (cleanPath.startsWith('uploads/')) return `/${cleanPath}`;
    return `/${cleanPath}`;
};

export const APP_NAME = 'CarpetStore';

export const DEFAULT_PAGE_SIZE = 10;
