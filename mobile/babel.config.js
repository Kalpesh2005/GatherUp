module.exports = function(api) {
  api.cache(true);
  
  return {
    presets: ['babel-preset-expo'],
    plugins: [
      [
        'module-resolver',
        {
          root: ['.'],
          alias: {
            '@/lib': './src/lib',
            '@/context': './src/context',
            '@/hooks': './src/hooks',
            '@/ui': './src/ui'
          }
        }
      ],
      // Reanimated plugin MUST be last in the plugins array
      'react-native-reanimated/plugin'
    ]
  };
}
