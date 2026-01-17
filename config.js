// Configuration settings
export const API_BASE_URL = '/api';

export const getImagePath = (path) => {
    if (!path) return 'https://via.placeholder.com/600x400?text=No+Image';
    if (path.startsWith('http')) return path;
    
    // For local files without slashes, assume it's a hero slide managed by serve-media.php
    if (!path.includes('/')) {
        return `/serve-media.php?type=hero_slide&file=${encodeURIComponent(path)}`;
    }

    const cleanPath = path.replace(/^\//, '');
    if (cleanPath.startsWith('assets/')) return `/${cleanPath}`;
    if (cleanPath.startsWith('uploads/')) return `/${cleanPath}`;
    return `/${cleanPath}`;
};

export const APP_NAME = 'CarpetStore';

export const DEFAULT_PAGE_SIZE = 10;
