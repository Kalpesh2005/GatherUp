export default {
  expo: {
    name: "GatherUp",
    slug: "gatherup-mobile",
    scheme: "gatherup",
    version: "1.0.0",
    orientation: "portrait",
    platforms: ["ios", "android", "web"],
    updates: {
      fallbackToCacheTimeout: 0
    },
    assetBundlePatterns: ["**/*"],
    ios: {
      supportsTablet: true
    },
    android: {
      adaptiveIcon: {
        backgroundColor: "#ffffff"
      }
    },
    web: {
      bundler: "metro",
      output: "static",
      favicon: ""
    },
    plugins: [
      [
        "expo-router",
        {
          origin: false // Use automatic origin detection for development
        }
      ]
    ],
    extra: {
      backendUrl: process.env.EXPO_PUBLIC_BACKEND_URL || "http://localhost:4000",
      router: {
        origin: false
      },
      eas: {
        projectId: "00000000-0000-0000-0000-000000000000"
      }
    }
  }
};
