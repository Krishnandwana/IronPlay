# Quick Start Guide

Welcome to IronPlay! This guide will help you get up and running quickly.

## 📋 Prerequisites

- **Node.js** 18+ ([Download](https://nodejs.org/))
- **Python** 3.9+ ([Download](https://python.org/))
- **Expo CLI**: `npm install -g expo-cli`
- **Mobile Device** or iOS Simulator/Android Emulator

## 🚀 5-Minute Setup

### Step 1: Clone the Repository

```bash
git clone <repository-url>
cd IronPlay
```

### Step 2: Start the Backend

```bash
cd backend
python -m venv venv

# On Windows:
venv\Scripts\activate

# On Mac/Linux:
source venv/bin/activate

pip install -r requirements.txt
python main.py
```

Backend will start at `http://localhost:8000`

### Step 3: Configure Mobile App

Open a new terminal:

```bash
cd mobile
npm install
```

Update API endpoint in `mobile/src/services/api.ts`:
- For simulator: Use `http://localhost:8000/api`
- For physical device: Use `http://YOUR_COMPUTER_IP:8000/api`

### Step 4: Start Mobile App

```bash
npm start
```

Scan QR code with:
- **iOS**: Camera app or Expo Go
- **Android**: Expo Go app

## 🎮 Try It Out!

1. **Select a Game Mode**
   - Choose from Flappy, Runner, Defense, or Endurance mode

2. **Grant Camera Permission**
   - Allow camera access when prompted

3. **Start Workout**
   - Position yourself in frame
   - Start exercising!

4. **View Results**
   - Complete your set
   - See your score and achievements

## 🎯 Supported Exercises

- **Bicep Curls** - Full arm flexion/extension
- **Tricep Pushdowns** - Arm extension with lockout
- **Deadlift** - Hip hinge to lockout
- **Bench Press** - Chest press movement

## 📱 Device Requirements

- Camera (front or rear)
- iOS 13+ or Android 8+
- Good lighting conditions
- Space to perform exercises

## ⚙️ Configuration

### Backend Configuration

Create `backend/.env`:
```env
DEBUG=True
HOST=0.0.0.0
PORT=8000
```

### Mobile Configuration

Edit `mobile/app.json` to customize:
- App name
- Bundle identifier
- Icons and splash screens

## 🐛 Common Issues

### Camera Not Working
- Check permissions in device settings
- Restart the app

### Cannot Connect to Backend
- Verify backend is running
- Check API URL in `api.ts`
- For physical device, use computer's IP (not localhost)

### Exercises Not Detected
- Ensure full body is visible
- Improve lighting
- Move closer to camera

## 📚 Next Steps

- Read [DEVELOPMENT.md](docs/DEVELOPMENT.md) for detailed documentation
- Check out backend API at `http://localhost:8000/docs`
- Customize game modes and exercises
- Train your own ML models

## 🤝 Need Help?

- Check the [full documentation](README.md)
- Open an issue on GitHub
- Review backend logs for errors

## 🎉 You're Ready!

Start working out and turning fitness into a game! 💪🎮
