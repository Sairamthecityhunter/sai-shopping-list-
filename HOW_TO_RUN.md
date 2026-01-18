# 🚀 How to Run FreshBazaar Shopping List App

## Quick Start

### Option 1: Run Web Version (Easiest)
```bash
npm run dev:metro
```
Then open your browser to: `http://localhost:8081`

### Option 2: Run Full Stack (Web + Backend Server)
```bash
npm run dev
```
This starts both:
- Frontend (Metro bundler) on port 8081
- Backend server (tRPC API)

### Option 3: Run on Mobile Device

#### iOS Simulator
```bash
npm run ios
```

#### Android Emulator
```bash
npm run android
```

#### Scan QR Code (Expo Go App)
```bash
npm run dev:metro
```
Then scan the QR code with:
- **iOS**: Camera app
- **Android**: Expo Go app

---

## Prerequisites

1. **Node.js** (v18+) - ✅ Installed
2. **Dependencies** - ✅ Installed
3. **Expo CLI** - Installed via npm

---

## Available Commands

| Command | Description |
|---------|-------------|
| `npm run dev` | Start both frontend & backend |
| `npm run dev:metro` | Start frontend only (web) |
| `npm run dev:server` | Start backend only |
| `npm run ios` | Run on iOS simulator |
| `npm run android` | Run on Android emulator |
| `npm run check` | Type check TypeScript |
| `npm run lint` | Lint code |
| `npm run test` | Run tests |

---

## Troubleshooting

### Port Already in Use
If port 8081 is busy:
```bash
EXPO_PORT=8082 npm run dev:metro
```

### Clear Cache
```bash
npx expo start --clear
```

### Reset Metro Bundler
```bash
npx expo start --reset-cache
```

---

## Opening the App

Once the dev server starts:

1. **Web Browser**: Automatically opens or go to `http://localhost:8081`
2. **Mobile**: 
   - Install Expo Go app
   - Scan QR code from terminal
   - Or use `npm run ios` / `npm run android`

---

## First Time Setup

If you haven't set up the database:
```bash
npm run db:push
```

---

## Need Help?

- Check terminal output for errors
- Make sure all dependencies are installed: `npm install`
- Try clearing cache: `npx expo start --clear`

