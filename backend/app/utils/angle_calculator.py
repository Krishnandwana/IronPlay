"""
Angle Calculator Utility
Calculates angles between three keypoints
"""

import numpy as np
from app.models.pose import Keypoint

class AngleCalculator:
    @staticmethod
    def calculate_angle(point1: Keypoint, point2: Keypoint, point3: Keypoint) -> float:
        """
        Calculate angle at point2 formed by point1-point2-point3
        Uses vector mathematics
        """
        # Create vectors
        vector1 = np.array([point1.x - point2.x, point1.y - point2.y])
        vector2 = np.array([point3.x - point2.x, point3.y - point2.y])
        
        # Calculate angle
        cos_angle = np.dot(vector1, vector2) / (
            np.linalg.norm(vector1) * np.linalg.norm(vector2)
        )
        
        # Clamp to valid range to avoid numerical errors
        cos_angle = np.clip(cos_angle, -1.0, 1.0)
        
        # Convert to degrees
        angle = np.degrees(np.arccos(cos_angle))
        
        return float(angle)
    
    @staticmethod
    def calculate_distance(point1: Keypoint, point2: Keypoint) -> float:
        """
        Calculate Euclidean distance between two keypoints
        """
        dx = point2.x - point1.x
        dy = point2.y - point1.y
        dz = (point2.z or 0) - (point1.z or 0)
        
        distance = np.sqrt(dx**2 + dy**2 + dz**2)
        
        return float(distance)
