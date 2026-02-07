"""
Session API Endpoints
Handles workout session management
"""

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import Optional, List
import logging
from datetime import datetime

from app.services.session_manager import SessionManager

router = APIRouter()
logger = logging.getLogger(__name__)

# Initialize session manager
session_manager = SessionManager()

class StartSessionRequest(BaseModel):
    userId: str
    exerciseType: str
    gameMode: str
    startTime: int

class SessionResult(BaseModel):
    sessionId: str
    totalReps: int
    perfectReps: int
    score: int
    duration: int
    achievements: List[str]

@router.post("/start")
async def start_session(request: StartSessionRequest):
    """
    Start a new workout session
    """
    try:
        session_id = await session_manager.create_session(
            user_id=request.userId,
            exercise_type=request.exerciseType,
            game_mode=request.gameMode,
            start_time=request.startTime
        )
        
        return {"sessionId": session_id}
        
    except Exception as e:
        logger.error(f"Error starting session: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/end/{session_id}", response_model=SessionResult)
async def end_session(session_id: str):
    """
    End a workout session and get results
    """
    try:
        result = await session_manager.end_session(session_id)
        return result
        
    except Exception as e:
        logger.error(f"Error ending session: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/{session_id}")
async def get_session(session_id: str):
    """
    Get session details
    """
    try:
        session = await session_manager.get_session(session_id)
        if not session:
            raise HTTPException(status_code=404, detail="Session not found")
        return session
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error getting session: {e}")
        raise HTTPException(status_code=500, detail=str(e))
