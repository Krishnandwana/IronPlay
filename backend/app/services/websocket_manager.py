"""
WebSocket Manager Service
Manages WebSocket connections and real-time communication
"""

from fastapi import WebSocket
from typing import Dict
import logging
import json

from app.services.pose_processor import PoseProcessor
from app.services.session_manager import SessionManager
from app.models.pose import PoseFrame

logger = logging.getLogger(__name__)

class WebSocketManager:
    def __init__(self):
        self.active_connections: Dict[str, WebSocket] = {}
        self.pose_processor = PoseProcessor()
        self.session_manager = SessionManager()
        
    async def connect(self, websocket: WebSocket, session_id: str):
        """
        Connect a new WebSocket client
        """
        await websocket.accept()
        self.active_connections[session_id] = websocket
        logger.info(f"WebSocket connected: {session_id}")
        
    def disconnect(self, session_id: str):
        """
        Disconnect a WebSocket client
        """
        if session_id in self.active_connections:
            del self.active_connections[session_id]
            logger.info(f"WebSocket disconnected: {session_id}")
    
    async def process_pose_frame(self, session_id: str, data: dict) -> dict:
        """
        Process incoming pose frame data
        """
        try:
            # Parse pose frame
            pose_frame = PoseFrame(**data)
            
            # Process frame and get game signal
            game_signal = await self.pose_processor.process_frame(pose_frame)
            
            # Update session stats
            await self.session_manager.update_session_stats(
                session_id,
                game_signal.repCount,
                game_signal.score,
                perfect=(game_signal.quality >= 0.9)
            )
            
            # Convert to dict for JSON serialization
            return game_signal.model_dump()
            
        except Exception as e:
            logger.error(f"Error processing pose frame: {e}")
            return {
                "error": str(e),
                "exercise": "unknown",
                "state": "error",
                "quality": 0.0,
                "feedback": ["Error processing pose"],
                "repCount": 0,
                "score": 0,
            }
    
    async def broadcast(self, session_id: str, message: dict):
        """
        Send message to specific client
        """
        if session_id in self.active_connections:
            websocket = self.active_connections[session_id]
            try:
                await websocket.send_json(message)
            except Exception as e:
                logger.error(f"Error broadcasting to {session_id}: {e}")
                self.disconnect(session_id)
