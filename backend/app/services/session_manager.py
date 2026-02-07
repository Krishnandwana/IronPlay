"""
Session Manager Service
Manages workout sessions
"""

import uuid
from datetime import datetime
from typing import Optional
import logging

logger = logging.getLogger(__name__)

class SessionManager:
    def __init__(self):
        self.sessions = {}  # session_id -> session_data
        
    async def create_session(
        self, 
        user_id: str, 
        exercise_type: str, 
        game_mode: str,
        start_time: int
    ) -> str:
        """
        Create a new workout session
        """
        session_id = str(uuid.uuid4())
        
        session_data = {
            "sessionId": session_id,
            "userId": user_id,
            "exerciseType": exercise_type,
            "gameMode": game_mode,
            "startTime": start_time,
            "endTime": None,
            "totalReps": 0,
            "perfectReps": 0,
            "score": 0,
            "achievements": [],
        }
        
        self.sessions[session_id] = session_data
        logger.info(f"Created session {session_id} for user {user_id}")
        
        return session_id
    
    async def end_session(self, session_id: str) -> dict:
        """
        End a workout session and calculate results
        """
        if session_id not in self.sessions:
            raise ValueError(f"Session {session_id} not found")
        
        session = self.sessions[session_id]
        session["endTime"] = int(datetime.now().timestamp() * 1000)
        
        # Calculate duration
        duration = (session["endTime"] - session["startTime"]) // 1000  # seconds
        
        # Calculate achievements
        achievements = self._calculate_achievements(session)
        
        result = {
            "sessionId": session_id,
            "totalReps": session["totalReps"],
            "perfectReps": session["perfectReps"],
            "score": session["score"],
            "duration": duration,
            "achievements": achievements,
        }
        
        logger.info(f"Ended session {session_id}")
        
        return result
    
    async def get_session(self, session_id: str) -> Optional[dict]:
        """
        Get session data
        """
        return self.sessions.get(session_id)
    
    async def update_session_stats(
        self, 
        session_id: str, 
        rep_count: int, 
        score: int,
        perfect: bool = False
    ):
        """
        Update session statistics
        """
        if session_id not in self.sessions:
            return
        
        session = self.sessions[session_id]
        session["totalReps"] = rep_count
        session["score"] = score
        
        if perfect:
            session["perfectReps"] += 1
    
    def _calculate_achievements(self, session: dict) -> list:
        """
        Calculate achievements earned during session
        """
        achievements = []
        
        # First workout
        if session["totalReps"] > 0:
            achievements.append("First Rep!")
        
        # Perfect form streak
        if session["perfectReps"] >= 10:
            achievements.append("Perfect Form x10")
        
        # High score
        if session["score"] >= 1000:
            achievements.append("Score Master")
        
        # Endurance
        duration = (session.get("endTime", 0) - session["startTime"]) // 1000
        if duration >= 600:  # 10 minutes
            achievements.append("Endurance Warrior")
        
        return achievements
