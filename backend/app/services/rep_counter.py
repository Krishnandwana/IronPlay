"""
Rep Counter Service
Counts reps using state machine logic
"""

from typing import Tuple
import logging

logger = logging.getLogger(__name__)

class RepCounter:
    def __init__(self, exercise: str):
        self.exercise = exercise
        self.rep_count = 0
        self.previous_state = "neutral"
        self.current_state = "neutral"
        self.quality_scores = []
        
    def update(self, state: str, angles: dict) -> Tuple[int, float]:
        """
        Update rep count based on state transitions
        Returns: (rep_count, quality)
        """
        self.previous_state = self.current_state
        self.current_state = state
        
        # Detect rep completion based on exercise
        rep_completed = False
        quality = 0.8  # Default quality
        
        if self.exercise == "Bicep Curls":
            # Rep counted on up -> down transition
            if self.previous_state == "up" and self.current_state == "down":
                rep_completed = True
                quality = self._calculate_curl_quality(angles)
                
        elif self.exercise == "Tricep Pushdowns":
            # Rep counted on lockout
            if self.current_state == "lockout" and self.previous_state != "lockout":
                rep_completed = True
                quality = self._calculate_pushdown_quality(angles)
                
        elif self.exercise == "Deadlift":
            # Rep counted on lockout after hinge
            if self.current_state == "lockout" and self.previous_state == "hinge":
                rep_completed = True
                quality = self._calculate_deadlift_quality(angles)
                
        elif self.exercise == "Bench Press":
            # Rep counted on up -> down transition
            if self.previous_state == "up" and self.current_state == "down":
                rep_completed = True
                quality = self._calculate_bench_quality(angles)
        
        if rep_completed:
            self.rep_count += 1
            self.quality_scores.append(quality)
            logger.info(f"Rep {self.rep_count} completed for {self.exercise} with quality {quality:.2f}")
        
        # Return average quality
        avg_quality = sum(self.quality_scores) / len(self.quality_scores) if self.quality_scores else quality
        
        return self.rep_count, avg_quality
    
    def _calculate_curl_quality(self, angles: dict) -> float:
        """
        Calculate curl quality based on ROM
        """
        # Full ROM: elbow angle should go from ~180 to ~30
        left_elbow = angles.get('leftElbow', 90)
        right_elbow = angles.get('rightElbow', 90)
        
        # Ideal range: 30-60 degrees at peak contraction
        avg_angle = (left_elbow + right_elbow) / 2
        
        if 30 <= avg_angle <= 60:
            return 1.0  # Perfect
        elif 60 < avg_angle <= 80:
            return 0.8
        else:
            return 0.6
    
    def _calculate_pushdown_quality(self, angles: dict) -> float:
        """
        Calculate pushdown quality based on lockout
        """
        primary_angle = angles.get('primary', 160)
        
        # Full lockout should be close to 180 degrees
        if primary_angle >= 170:
            return 1.0
        elif primary_angle >= 160:
            return 0.8
        else:
            return 0.6
    
    def _calculate_deadlift_quality(self, angles: dict) -> float:
        """
        Calculate deadlift quality based on hip hinge and lockout
        """
        hip_hinge = angles.get('hipHinge', 120)
        
        # Good hip hinge: 80-110 degrees at bottom
        # Full lockout: 165-180 degrees at top
        if 165 <= hip_hinge <= 180:
            return 1.0  # Full lockout
        elif 150 <= hip_hinge < 165:
            return 0.7
        else:
            return 0.5
    
    def _calculate_bench_quality (self, angles: dict) -> float:
        """
        Calculate bench press quality
        """
        primary_angle = angles.get('primary', 120)
        
        # Full ROM: ~90 degrees at bottom, ~180 at top
        if 160 <= primary_angle <= 180:
            return 1.0
        elif 140 <= primary_angle < 160:
            return 0.8
        else:
            return 0.6
    
    def reset(self):
        """Reset counter"""
        self.rep_count = 0
        self.quality_scores = []
        self.previous_state = "neutral"
        self.current_state = "neutral"
