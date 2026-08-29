# 📱 Smart Todo Mobile & Web App

React Native (Android & Web) application built with TypeScript, Redux Toolkit, and Vector SVG design system.

---

## 🛠️ Tech Stack
- **Framework**: React Native CLI + React Native for Web
- **Language**: TypeScript
- **State Management**: Redux Toolkit (RTK)
- **Navigation**: React Navigation (Native Stack)
- **HTTP Client**: Axios with Bearer Interceptor
- **Web Bundler**: Vite

---

## 🚀 Running the App

### Option 1: Web / Google Chrome (Fastest)
```bash
npm install
npm run web
```
Opens in your browser at `http://localhost:3000`.

### Option 2: Physical Android Device via USB Cable / Tethering
1. Connect your Android phone via USB cable and enable **USB Debugging**.
2. Run `adb devices` to ensure phone is detected.
3. Run `adb reverse tcp:5000 tcp:5000` to allow the phone to reach the local backend.
4. Start Metro bundler:
   ```bash
   npm start
   ```
5. In a second terminal, build and run on device:
   ```bash
   npm run android
   ```

### Option 3: Android Studio Emulator
1. Start an Android Virtual Device (AVD) from Android Studio.
2. Run:
   ```bash
   npm run android
   ```

---

## 📜 Scripts
- `npm run web` — Run web version with Vite on port 3000
- `npm start` — Start React Native Metro bundler
- `npm run android` — Build and launch on connected Android device/emulator
- `npm run type-check` — Verify TypeScript with zero errors
