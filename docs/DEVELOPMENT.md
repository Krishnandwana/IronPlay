# Development Guide

## Getting Started

### 1. Clone and Setup

```bash
git clone <repository-url>
cd IronPlay
```

### 2. Backend Setup

```bash
cd backend
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate
pip install -r requirements.txt
uvicorn main:app --reload
```

### 3. Mobile Setup

```bash
cd mobile
npm install
npm start
```

### 4. ML Pipeline (Optional)

```bash
cd ml
pip install -r requirements.txt
python inference/pose_estimator.py  # Test with webcam
```

## Architecture

### System Flow

```
Mobile App (React Native)
    ↓ Camera Feed
Pose Estimation (MediaPipe)
    ↓ Keypoints
Backend (FastAPI)
    ↓ Process & Classify
ML Model (PyTorch)
    ↓ Exercise Detection
Game Logic
    ↓ Game Signals
Mobile App (Game Rendering)
```

### Communication

- **REST API**: Session management, user stats, leaderboard
- **WebSocket**: Real-time pose streaming and game signals

## Key Features Implementation

### 1. Pose Tracking

**Mobile:**
- Camera capture using `expo-camera`
- Frame processing at 10 FPS
- Send keypoints to backend

**Backend:**
- Receive pose frames via WebSocket
- Calculate joint angles
- Determine movement state

### 2. Exercise Detection

**Rule-based (Current):**
- Analyze joint movement patterns
- Calculate angle thresholds
- Classify based on heuristics

**ML-based (Future):**
- LSTM/CNN classifier
- Trained on labeled sequences
- Higher accuracy

### 3. Rep Counting

State machine logic:
```python
if state == "up" and prev_state == "down":
    rep_count += 1
```

Each exercise has specific states:
- Bicep Curls: up/down
- Deadlift: hinge/lockout
- Tricep: lockout/down
- Bench: up/down

### 4. Game Mechanics

**Flappy Mode:**
- Curl UP → bird flies up
- Curl DOWN → bird descends
- Full ROM → score boost

**Runner Mode:**
- Proper hinge → move forward
- Bad form → slow down/damage
- Lockout → checkpoint

**Defense Mode:**
- Full lockout → shield activates
- Partial reps → no protection

### 5. Form Feedback

Real-time feedback based on:
- Joint angles
- Movement quality
- ROM completion
- Symmetry (left/right)

## Code Structure

### Mobile (`mobile/src/`)

```
components/
  ├── HUDDisplay.tsx       # Game HUD overlay
  ├── PoseOverlay.tsx      # AR skeleton overlay
  └── ...

screens/
  ├── ModeSelectionScreen.tsx
  ├── LiveWorkoutGameplayScreen.tsx
  └── WorkoutSummaryScreen.tsx

game/
  └── GameCanvas.tsx       # Game rendering logic

services/
  ├── api.ts               # REST API calls
  └── websocket.ts         # WebSocket client

styles/
  └── theme.ts             # Theme configuration
```

### Backend (`backend/app/`)

```
api/
  ├── pose.py              # Pose streaming endpoints
  ├── exercise.py          # Exercise detection
  ├── session.py           # Session management
  └── ...

services/
  ├── pose_processor.py    # Pose analysis
  ├── rep_counter.py       # Rep counting logic
  ├── exercise_classifier.py
  └── session_manager.py

models/
  └── pose.py              # Data models

utils/
  └── angle_calculator.py  # Angle calculations
```

### ML (`ml/`)

```
models/
  └── exercise_classifier.py  # PyTorch models

inference/
  └── pose_estimator.py       # MediaPipe wrapper

training/
  └── train_classifier.py     # Training script
```

## Adding New Features

### Adding a New Exercise

1. **Define Exercise Mapping**

```python
# backend/app/services/pose_processor.py
if exercise == "New Exercise":
    angles['newAngle'] = calculate_angle(...)
    state = determine_state(angles, exercise)
```

2. **Add Rep Counting Logic**

```python
# backend/app/services/rep_counter.py
elif self.exercise == "New Exercise":
    if self.current_state == "target" and self.previous_state == "start":
        rep_completed = True
```

3. **Update Frontend**

```typescript
// mobile/src/screens/ModeSelectionScreen.tsx
const GAME_MODES = [
  // ... existing modes
  {
    id: 'new-mode',
    exercises: ['New Exercise'],
    // ...
  }
];
```

### Adding a New Game Mode

1. **Create Game Logic**

```typescript
// mobile/src/game/GameCanvas.tsx
case 'new-mode':
  return <NewGameComponent />;
```

2. **Update Backend Mapping**

```python
# backend/app/services/pose_processor.py
def _calculate_score(self, exercise: str, game_mode: str):
    if game_mode == "new-mode":
        # Custom scoring logic
```

## Testing

### Unit Tests

```bash
# Backend
cd backend
pytest tests/

# Mobile (if configured)
cd mobile
npm test
```

### Integration Testing

1. Start backend server
2. Use Postman/curl to test API endpoints
3. Test WebSocket with wscat:

```bash
wscat -c ws://localhost:8000/ws?session_id=test123
```

### Manual Testing

1. Run mobile app on device
2. Test each game mode
3. Verify rep counting accuracy
4. Check form feedback

## Optimization Tips

### Performance

**Mobile:**
- Process every 3rd frame (10 FPS)
- Use React.memo for components
- Optimize re-renders with useCallback

**Backend:**
- Use async/await for I/O
- Cache frequently accessed data
- Use connection pooling

### Battery Life

- Reduce frame processing rate
- Lower camera resolution
- Pause processing when app in background

### Accuracy

- Calibrate for each user
- Use temporal smoothing
- Collect more training data
- Fine-tune angle thresholds

## Deployment

### Backend Deployment

**Docker:**
```bash
cd backend
docker build -t ironplay-backend .
docker run -p 8000:8000 ironplay-backend
```

**Cloud:**
- AWS: Elastic Beanstalk, ECS
- Azure: App Service
- GCP: Cloud Run

### Mobile Deployment

**iOS:**
1. Configure signing in Xcode
2. `expo build:ios`
3. Upload to App Store Connect

**Android:**
1. Generate signing key
2. `expo build:android`
3. Upload to Google Play Console

## Troubleshooting

### Common Issues

**Camera not working:**
- Check permissions
- Verify camera usage description in app.json

**WebSocket disconnect:**
- Check network stability
- Verify backend is running
- Review timeout settings

**Inaccurate rep counting:**
- Adjust angle thresholds
- Improve lighting conditions
- Ensure full body visible in frame

**Performance issues:**
- Reduce frame rate
- Lower video quality
- Optimize component renders

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Write tests
5. Submit a pull request

## Resources

- [MediaPipe Documentation](https://mediapipe.dev)
- [FastAPI Documentation](https://fastapi.tiangolo.com)
- [React Native Documentation](https://reactnative.dev)
- [PyTorch Documentation](https://pytorch.org/docs)
