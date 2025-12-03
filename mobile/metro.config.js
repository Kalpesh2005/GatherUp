// Learn more https://docs.expo.dev/guides/customizing-metro
const { getDefaultConfig } = require('expo/metro-config');

/** @type {import('expo/metro-config').MetroConfig} */
const config = getDefaultConfig(__dirname);

// Ensure web platform is properly configured
config.resolver.platforms = ['native', 'web', 'ios', 'android'];

// Add resolver configuration for better module resolution
config.resolver = {
  ...config.resolver,
  unstable_enablePackageExports: true,
};

// Enable source maps for better error debugging
config.transformer = {
  ...config.transformer,
  getTransformOptions: async () => ({
    transform: {
      experimentalImportSupport: false,
      inlineRequires: true,
    },
  }),
  // Add unstable_allowRequireContext for web compatibility
  unstable_allowRequireContext: true,
};

module.exports = config;

