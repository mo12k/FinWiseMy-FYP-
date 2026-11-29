# FinWiseMY Mobile App

React Native + TypeScript app for users and merchants. **Android only.**

Requires JDK 17, Android Studio, the Android SDK and an emulator or USB device
([environment setup](https://reactnative.dev/docs/set-up-your-environment)).

```powershell
npm.cmd install
npm.cmd start            # terminal 1: Metro bundler
npm.cmd run android      # terminal 2: build and install on the device/emulator
npm.cmd run typecheck
npm.cmd run lint
npm.cmd test
```

Current status: in-memory app state (`src/store/AppStore.tsx`) until the backend API is connected.
Supabase Auth and the NestJS API are not connected yet.
