"""
Leaderboard API Endpoints
"""

from fastapi import APIRouter, HTTPException, Query
from typing import Optional
import logging

router = APIRouter()
logger = logging.getLogger(__name__)

@router.get("/leaderboard")
async def get_leaderboard(exercise: Optional[str] = Query(None)):
    """
    Get leaderboard data
    """
    try:
        # Mock data - replace with actual database queries
        leaderboard_data = [
            {"rank": 1, "username": "CYBER_ATHLETE_01", "score": 9850, "level": 12},
            {"rank": 2, "username": "IronWarrior", "score": 9200, "level": 11},
            {"rank": 3, "username": "FitnessBeast", "score": 8750, "level": 10},
            {"rank": 4, "username": "GymShark", "score": 8400, "level": 10},
            {"rank": 5, "username": "PowerLifter", "score": 8100, "level": 9},
        ]
        
        return {
            "exercise": exercise or "all",
            "leaderboard": leaderboard_data
        }
        
    except Exception as e:
        logger.error(f"Error getting leaderboard: {e}")
        raise HTTPException(status_code=500, detail=str(e))
