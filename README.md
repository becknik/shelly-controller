# Welcome to your Expo app 👋

This is an [Expo](https://expo.dev) project created with [`create-expo-app`](https://www.npmjs.com/package/create-expo-app).

## Get started

1. Install dependencies

   ```bash
   pnpm install
   ```

2. Start the app

   ```bash
   pnpx expo start
   ```

In the output, you'll find options to open the app in a

- [development build](https://docs.expo.dev/develop/development-builds/introduction/)
- [Android emulator](https://docs.expo.dev/workflow/android-studio-emulator/)
- [iOS simulator](https://docs.expo.dev/workflow/ios-simulator/)
- [Expo Go](https://expo.dev/go), a limited sandbox for trying out app development with Expo

You can start developing by editing the files inside the **app** directory. This project uses [file-based routing](https://docs.expo.dev/router/introduction).

### Local Android Production Build

1. Prepare the build
   ```
   pnpx expo prebuild --platform android --clean
   ```
2. Make sure that the changes from the expo's [local build setup guide](https://docs.expo.dev/guides/local-app-production) are reverted in git and the enviroment variables are exported
3. Enter the build directory and run the apk build (for publishable build: `app:bundleRelease`)
   ```
   cd android && gradle app:assembleRelease
   ```

### Local Android Debug Build

TODO: How to do this? => How to avoid it from conflicting with the package name of the release build?

# References

- [react-native](https://reactnative.dev/docs/getting-started)
- [react-paper](https://oss.callstack.com/react-native-paper/docs/components/ActivityIndicator)
- [NativeWind](https://www.nativewind.dev/v5/guides/third-party-components)
- [tailwind](https://tailwindcss.com/docs/installation/using-vite)
- [TanStack Query](https://tanstack.com/query/latest)
- [Bottom Sheet](https://gorhom.dev/react-native-bottom-sheet/)
- [i18n-react](https://react.i18next.com/) & [i18n](https://www.i18next.com/overview/typescript)
- [gifted-charts](https://gifted-charts.web.app/)

## Expo

- [Expo](https://docs.expo.dev/guides/overview/)
- [Build Props](https://docs.expo.dev/versions/latest/sdk/build-properties/)
