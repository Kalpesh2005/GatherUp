import { Dimensions } from 'react-native';

const { width: screenWidth, height: screenHeight } = Dimensions.get('window');

// For percentage-based widths (0-100)
export const rw = (percentage: number) => (screenWidth * percentage) / 100;

// For percentage-based heights (0-100)
export const rh = (percentage: number) => (screenHeight * percentage) / 100;

// For responsive font sizes with min/max constraints
export const rf = (size: number) => {
    const scale = screenWidth / 375; // Base on iPhone X width (375px)
    const scaledSize = size * scale;

    // Apply min/max constraints to prevent text from being too small or too large
    const minSize = size * 0.85; // Never smaller than 85% of base size
    const maxSize = size * 1.3;  // Never larger than 130% of base size

    return Math.round(Math.max(minSize, Math.min(maxSize, scaledSize)));
};

// For responsive component sizes (icons, avatars, etc.)
export const rSize = (size: number) => {
    const scale = screenWidth / 375;
    const scaledSize = size * scale;

    // Apply constraints for component sizing
    const minSize = size * 0.8;
    const maxSize = size * 1.2;

    return Math.round(Math.max(minSize, Math.min(maxSize, scaledSize)));
};
