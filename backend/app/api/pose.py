"""
Pose API Endpoints
Handles pose streaming and processing
"""

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import List, Optional
import logging

from app.services.pose_processor import PoseProcessor
from app.models.pose import PoseFrame, Keypoint

router = APIRouter()
logger = logging.getLogger(__name__)

# Initialize pose processor
pose_processor = PoseProcessor()

class PoseStreamRequest(BaseModel):
    keypoints: List[Keypoint]
    timestamp: int
    exercise: Optional[str] = None

class GameSignal(BaseModel):
    exercise: str
    state: str  # 'up', 'down', 'lockout', 'hinge', 'neutral'
    angle: Optional[float] = None
    quality: float
    feedback: List[str]
    repCount: int
    score: int

@router.post("/pose-stream", response_model=GameSignal)
async def stream_pose(request: PoseStreamRequest):
    """
    Stream pose data and get game signal
    """
    try:
        # Create pose frame
        pose_frame = PoseFrame(
            keypoints=request.keypoints,
            timestamp=request.timestamp,
            exercise=request.exercise
        )
        
        # Process pose frame
        game_signal = await pose_processor.process_frame(pose_frame)
        
        return game_signal
        
    except Exception as e:
        logger.error(f"Error processing pose stream: {e}")
        raise HTTPException(status_code=500, detail=str(e))
