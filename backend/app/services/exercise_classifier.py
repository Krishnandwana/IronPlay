"""
Exercise Classifier Service
Classifies exercise type from pose sequence using ML
"""

import numpy as np
from typing import List, Tuple
import logging

from app.models.pose import Keypoint

logger = logging.getLogger(__name__)

class ExerciseClassifier:
    def __init__(self):
        """
        Initialize exercise classifier
        In production, load a trained PyTorch model here
        """
        self.model = None  # Placeholder for ML model
        
    async def classify(self, sequence: List[List[Keypoint]]) -> Tuple[str, float]:
        """
        Classify exercise from keypoint sequence
        Returns: (exercise_name, confidence)
        """
        # For now, use rule-based classification
        # In production, this would use a trained LSTM/Temporal CNN model
        
        if len(sequence) < 5:
            return "unknown", 0.0
        
        # Extract features from sequence
        features = self._extract_features(sequence)
        
        # Rule-based classification (replace with ML model)
        exercise, confidence = self._rule_based_classify(features)
        
        logger.info(f"Classified exercise as {exercise} with confidence {confidence:.2f}")
        
        return exercise, confidence
    
    def _extract_features(self, sequence: List[List[Keypoint]]) -> dict:
        """
        Extract relevant features from pose sequence
        """
        features = {
            'elbow_movement': 0.0,
            'hip_movement': 0.0,
            'vertical_movement': 0.0,
            'arm_predominant': False,
            'leg_predominant': False,
        }
        
        # Calculate movement ranges
        elbow_positions = []
        hip_positions = []
        shoulder_positions = []
        
        for frame in sequence:
            kp_dict = {kp.name: kp for kp in frame}
            
            # Track elbow movement
            if 'leftElbow' in kp_dict:
                elbow_positions.append(kp_dict['leftElbow'].y)
            
            # Track hip movement
            if 'leftHip' in kp_dict:
                hip_positions.append(kp_dict['leftHip'].y)
            
            # Track shoulder movement
            if 'leftShoulder' in kp_dict:
                shoulder_positions.append(kp_dict['leftShoulder'].y)
        
        # Calculate movement ranges
        if elbow_positions:
            features['elbow_movement'] = max(elbow_positions) - min(elbow_positions)
        if hip_positions:
            features['hip_movement'] = max(hip_positions) - min(hip_positions)
        if shoulder_positions:
            features['vertical_movement'] = max(shoulder_positions) - min(shoulder_positions)
        
        # Determine predominant movement
        features['arm_predominant'] = features['elbow_movement'] > features['hip_movement']
        features['leg_predominant'] = features['hip_movement'] > features['elbow_movement']
        
        return features
    
    def _rule_based_classify(self, features: dict) -> Tuple[str, float]:
        """
        Rule-based classification (temporary until ML model is trained)
        """
        elbow_mov = features['elbow_movement']
        hip_mov = features['hip_movement']
        vert_mov = features['vertical_movement']
        
        # Bicep Curls: High elbow movement, low hip movement
        if elbow_mov > 0.2 and hip_mov < 0.1:
            return "Bicep Curls", 0.85
        
        # Tricep Pushdowns: Moderate elbow movement, arms extended
        if elbow_mov > 0.15 and hip_mov < 0.1 and vert_mov < 0.1:
            return "Tricep Pushdowns", 0.80
        
        # Deadlift: High hip movement, vertical body movement
        if hip_mov > 0.2 and vert_mov > 0.15:
            return "Deadlift", 0.90
        
        # Bench Press: Moderate arm movement, horizontal position
        if elbow_mov > 0.15 and vert_mov < 0.15:
            return "Bench Press", 0.75
        
        return "unknown", 0.0
