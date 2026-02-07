# IronPlay Backend

## Setup

### Installation

1. Create virtual environment:
```bash
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate
```

2. Install dependencies:
```bash
pip install -r requirements.txt
```

### Running the Server

Development:
```bash
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

Production:
```bash
uvicorn main:app --host 0.0.0.0 --port 8000 --workers 4
```

## API Endpoints

### Pose Streaming
- `POST /api/pose-stream` - Stream pose data and get game signals
- `POST /api/exercise-detect` - Detect exercise from pose sequence

### Session Management
- `POST /api/session/start` - Start new workout session
- `POST /api/session/end/{session_id}` - End session and get results
- `GET /api/session/{session_id}` - Get session details

### User & Leaderboard
- `GET /api/user/{user_id}/stats` - Get user statistics
- `GET /api/leaderboard` - Get leaderboard data

### WebSocket
- `WS /ws?session_id={session_id}` - Real-time pose streaming

## Architecture

```
backend/
├── app/
│   ├── api/           # API endpoints
│   ├── models/        # Data models
│   ├── services/      # Business logic
│   └── utils/         # Utilities
├── main.py            # App entry point
└── requirements.txt   # Dependencies
```

## Environment Variables

Create a `.env` file:

```env
MONGODB_URL=mongodb://localhost:27017
REDIS_URL=redis://localhost:6379
DEBUG=True
```

## Testing

Run tests:
```bash
pytest tests/
```

## Deployment

### Docker

Build:
```bash
docker build -t ironplay-backend .
```

Run:
```bash
docker run -p 8000:8000 ironplay-backend
```

### Cloud Deployment

Deploy to cloud platforms:
- AWS: Use Elastic Beanstalk or ECS
- Azure: Use App Service
- Google Cloud: Use Cloud Run
