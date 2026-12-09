const isDevBuild = process.env.APP_VARIANT === 'development';
console.error(`Building a ${isDevBuild ? 'DEV' : 'PRODUCTION'} build`);

export default {
  expo: {
    name: `Shelly Controller${isDevBuild ? ' (Dev)' : ''}`,
    slug: `shelly-controller${isDevBuild ? '-dev' : ''}`,
    version: '1.0.0',
    icon: './assets/images/icon.png',
    scheme: 'shellycontroller',
    userInterfaceStyle: 'automatic',
    newArchEnabled: true,
    ios: {
      supportsTablet: true,
      bundleIdentifier: 'com.becknik.shellycontroller',
    },
    android: {
      package: `com.becknik.shellycontroller${isDevBuild ? '.dev' : ''}`,
    },
    web: {
      bundler: 'metro',
      output: 'static',
      favicon: './assets/images/favicon.png',
    },
    plugins: [
      'expo-router',
      ['expo-localization', { supportedLocales: ['en'] }],
      [
        'expo-splash-screen',
        {
          image: './assets/images/splash-icon.png',
          imageWidth: 200,
          resizeMode: 'contain',
          backgroundColor: '#ffffff',
          dark: {
            backgroundColor: '#000000',
          },
        },
      ],
      ['expo-sqlite', { enableFTS: false }],
      [
        'expo-build-properties',
        {
          android: {
            buildArchs: ['arm64-v8a', 'armeabi-v7a'],
            usesCleartextTraffic: true,
          },
        },
      ],
    ],
    experiments: {
      typedRoutes: true,
      reactCompiler: true,
    },
  },
};
