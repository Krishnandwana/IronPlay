"""
Pose Models
Data models for pose estimation
"""

from pydantic import BaseModel
from typing import List, Optional

class Keypoint(BaseModel):
    name: str
    x: float
    y: float
    z: Optional[float] = None
    confidence: float

class PoseFrame(BaseModel):
    keypoints: List[Keypoint]
    timestamp: int
    exercise: Optional[str] = None

class GameSignal(BaseModel):
    exercise: str
    state: str  # 'up', 'down', 'lockout', 'hinge', 'neutral'
    angle: Optional[float] = None
    quality: float  # 0-1 score
    feedback: List[str]
    repCount: int
    score: int
