# 🏋️ IronPlay - AI Fitness Gaming Platform

Turn real-world strength training into interactive gameplay using AI-powered pose estimation.

## 🎮 Overview

IronPlay is a mobile AI fitness game that tracks full-body movement during exercises (bicep curls, tricep pushdowns, deadlifts, bench press) and maps biomechanical movement to game mechanics. Correct reps keep your game character alive and progressing, while poor form causes penalties.

## 🏗️ Architecture

```
┌─────────────────┐      ┌──────────────────┐      ┌─────────────────┐
│  React Native   │ ───→ │  FastAPI Backend │ ───→ │ PyTorch ML      │
│  (Mobile UI)    │ ←─── │  (Game Logic)    │ ←─── │ (Pose Tracking) │
└─────────────────┘      └──────────────────┘      └─────────────────┘
```

### Tech Stack
- **Frontend**: React Native + Expo
- **Backend**: FastAPI (Python)
- **ML**: PyTorch + MediaPipe
- **Real-time**: WebSockets

## 🎯 Exercise → Game Mappings

### 1️⃣ Bicep Curls → Flappy Mode
- Curl UP → bird goes UP
- Curl DOWN → bird goes DOWN
- Full ROM = score boost

### 2️⃣ Tricep Pushdowns → Defense Mode
- Full lockout → shield/boost
- Partial reps → no points

### 3️⃣ Deadlift → Runner Mode
- Proper hinge → character moves forward
- Rounded back → damage
- Lockout → checkpoint

### 4️⃣ Bench Press → Flappy Mode
- Smooth press → bird gains altitude
- Uneven press → wobble effect
- Paused reps → multiplier

## 📱 Game Modes

1. **Flappy Mode** - Navigate obstacles with curls/bench
2. **Runner Mode** - Progress forward with deadlifts
3. **Defense Mode** - Shield up with pushdowns
4. **Endurance Mode** - AMRAP (As Many Reps As Possible)

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- Python 3.9+
- Expo CLI
- iOS/Android device or simulator

### Mobile App Setup
```bash
cd mobile
npm install
npm start
```

### Backend Setup
```bash
cd backend
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate
pip install -r requirements.txt
uvicorn main:app --reload
```

### ML Pipeline Setup
```bash
cd ml
pip install -r requirements.txt
python -m inference.pose_estimator
```

## 📂 Project Structure

```
IronPlay/
├── mobile/              # React Native frontend
├── backend/             # FastAPI backend
├── ml/                  # PyTorch ML pipeline
└── docs/                # Documentation
```

## 🔥 Advanced Features

- 🔊 Real-time voice cues ("Chest up", "Lock it out")
- 🧠 Adaptive difficulty based on fatigue
- 🏆 PR (Personal Record) detection
- 🎥 Replay with pose overlay
- 📊 Form heatmaps
- 🔥 Streak tracking
- 🏅 Achievement system

## 📊 Pose Keypoints Used

- Shoulders
- Elbows
- Wrists
- Hips
- Knees
- Ankles

## 🎨 Design System

- **Primary Color**: #00e677 (Neon Green)
- **Background**: #0f2319 (Dark Green)
- **Font**: Space Grotesk
- **Style**: Cyberpunk fitness aesthetic with glass morphism

## 📝 API Endpoints

- `POST /api/pose-stream` - Stream pose data
- `POST /api/exercise-detect` - Detect exercise type
- `GET /api/rep-count` - Get rep count
- `POST /api/score` - Calculate game score

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch
3. Commit your changes
4. Push to the branch
5. Open a Pull Request

## 📄 License

MIT License - see LICENSE file for details

## 🙏 Acknowledgments

- MediaPipe for pose estimation models
- Tailwind CSS for UI styling
- React Native community

---

Built with 💪 and 🧠 for the future of fitness gaming
