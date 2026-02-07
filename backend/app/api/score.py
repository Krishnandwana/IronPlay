"""
Score API Endpoints
Handles game scoring
"""

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
import logging

router = APIRouter()
logger = logging.getLogger(__name__)

class ScoreRequest(BaseModel):
    sessionId: str
    score: int

@router.post("/score")
async def submit_score(request: ScoreRequest):
    """
    Submit score for a session
    """
    try:
        # Score is typically calculated on the backend, 
        # but can accept client score for verification
        return {
            "success": True,
            "message": "Score submitted successfully"
        }
        
    except Exception as e:
        logger.error(f"Error submitting score: {e}")
        raise HTTPException(status_code=500, detail=str(e))
