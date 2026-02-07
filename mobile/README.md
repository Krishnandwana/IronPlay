# IronPlay Mobile App

React Native mobile application for AI fitness gaming.

## Setup

### Prerequisites
- Node.js 18+
- Expo CLI: `npm install -g expo-cli`
- iOS Simulator (Mac) or Android Studio (Windows/Mac/Linux)

### Installation

1. Install dependencies:
```bash
cd mobile
npm install
```

2. Start the development server:
```bash
npm start
```

3. Run on device/simulator:
```bash
# iOS
npm run ios

# Android
npm run android

# Web (for testing)
npm run web
```

## Project Structure

```
mobile/
├── src/
│   ├── components/    # Reusable UI components
│   ├── screens/       # Screen components
│   ├── game/          # Game logic and rendering
│   ├── services/      # API and WebSocket services
│   ├── hooks/         # Custom React hooks
│   ├── utils/         # Utility functions
│   └── styles/        # Theme and styles
├── assets/            # Images, fonts, etc.
├── App.tsx            # Main app component
└── package.json       # Dependencies
```

## Features

- 📷 Real-time pose tracking with camera
- 🎮 Multiple game modes (Flappy, Runner, Defense, Endurance)
- 💪 Exercise classification (Bicep Curls, Deadlift, Bench Press, Tricep Pushdowns)
- 📊 Rep counting and form feedback
- 🏆 Achievements and leaderboards
- 🔥 Streak tracking

## Configuration

### API Endpoint

Update the API base URL in `src/services/api.ts`:

```typescript
const API_BASE_URL = 'http://YOUR_SERVER_IP:8000/api';
```

### Camera Permissions

The app requests camera permissions automatically. Ensure your device grants access.

## Development

### Hot Reload

The app supports hot reload. Changes to source files will automatically refresh the app.

### Debugging

Use React Native Debugger or Chrome DevTools:
1. Shake device or press `Cmd+D` (iOS) / `Cmd+M` (Android)
2. Select "Debug"

## Building for Production

### iOS

1. Configure app signing in Xcode
2. Build:
```bash
expo build:ios
```

### Android

1. Configure signing key
2. Build:
```bash
expo build:android
```

## Troubleshooting

### Camera not working
- Check permissions in device settings
- Ensure app has camera access granted

### API connection issues
- Verify backend server is running
- Check network connectivity
- Use correct IP address (not localhost on physical device)
