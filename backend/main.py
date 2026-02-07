"""
FastAPI Backend for IronPlay
Main application entry point
"""

from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager
import logging

from app.api import pose, exercise, score, session, user, leaderboard
from app.services.websocket_manager import WebSocketManager

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# WebSocket Manager
ws_manager = WebSocketManager()

@asynccontextmanager
async def lifespan(app: FastAPI):
    """Startup and shutdown events"""
    logger.info("🚀 IronPlay backend starting up...")
    yield
    logger.info("👋 IronPlay backend shutting down...")

# Create FastAPI app
app = FastAPI(
    title="IronPlay API",
    description="AI Fitness Gaming Platform - Backend API",
    version="1.0.0",
    lifespan=lifespan,
)

# CORS configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # In production, specify exact origins
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include API routers
app.include_router(pose.router, prefix="/api", tags=["Pose"])
app.include_router(exercise.router, prefix="/api", tags=["Exercise"])
app.include_router(score.router, prefix="/api", tags=["Score"])
app.include_router(session.router, prefix="/api/session", tags=["Session"])
app.include_router(user.router, prefix="/api/user", tags=["User"])
app.include_router(leaderboard.router, prefix="/api", tags=["Leaderboard"])

@app.get("/")
async def root():
    """Root endpoint"""
    return {
        "app": "IronPlay",
        "version": "1.0.0",
        "status": "online",
        "message": "Welcome to IronPlay AI Fitness Gaming Platform 🏋️💪"
    }

@app.get("/health")
async def health_check():
    """Health check endpoint"""
    return {"status": "healthy", "service": "ironplay-backend"}

@app.websocket("/ws")
async def websocket_endpoint(websocket: WebSocket, session_id: str):
    """
    WebSocket endpoint for real-time pose streaming
    """
    await ws_manager.connect(websocket, session_id)
    try:
        while True:
            # Receive pose frame data
            data = await websocket.receive_json()
            
            # Process pose frame
            response = await ws_manager.process_pose_frame(session_id, data)
            
            # Send back game signal
            await websocket.send_json(response)
            
    except WebSocketDisconnect:
        logger.info(f"WebSocket disconnected for session {session_id}")
        ws_manager.disconnect(session_id)
    except Exception as e:
        logger.error(f"WebSocket error: {e}")
        ws_manager.disconnect(session_id)

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(
        "main:app",
        host="0.0.0.0",
        port=8000,
        reload=True,
        log_level="info"
    )
