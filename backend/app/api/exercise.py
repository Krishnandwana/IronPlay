"""
Exercise API Endpoints
Handles exercise detection and classification
"""

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import List
import logging

from app.services.exercise_classifier import ExerciseClassifier
from app.models.pose import Keypoint

router = APIRouter()
logger = logging.getLogger(__name__)

# Initialize exercise classifier
exercise_classifier = ExerciseClassifier()

class ExerciseDetectRequest(BaseModel):
    sequence: List[List[Keypoint]]

class ExerciseDetectResponse(BaseModel):
    exercise: str
    confidence: float

@router.post("/exercise-detect", response_model=ExerciseDetectResponse)
async def detect_exercise(request: ExerciseDetectRequest):
    """
    Detect exercise type from pose keypoint sequence
    """
    try:
        exercise, confidence = await exercise_classifier.classify(request.sequence)
        
        return ExerciseDetectResponse(
            exercise=exercise,
            confidence=confidence
        )
        
    except Exception as e:
        logger.error(f"Error detecting exercise: {e}")
        raise HTTPException(status_code=500, detail=str(e))
