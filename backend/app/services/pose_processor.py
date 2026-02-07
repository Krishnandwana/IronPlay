"""
Pose Processor Service
Processes pose frames and generates game signals
"""

import numpy as np
from typing import List, Tuple
import logging

from app.models.pose import PoseFrame, GameSignal, Keypoint
from app.services.rep_counter import RepCounter
from app.utils.angle_calculator import AngleCalculator

logger = logging.getLogger(__name__)

class PoseProcessor:
    def __init__(self):
        self.rep_counters = {}  # session_id -> RepCounter
        self.angle_calculator = AngleCalculator()
        self.session_scores = {}  # session_id -> score
        
    async def process_frame(self, pose_frame: PoseFrame) -> GameSignal:
        """
        Process a pose frame and generate game signal
        """
        exercise = pose_frame.exercise or "unknown"
        
        # Get or create rep counter for this exercise
        if exercise not in self.rep_counters:
            self.rep_counters[exercise] = RepCounter(exercise)
        
        rep_counter = self.rep_counters[exercise]
        
        # Calculate relevant angles based on exercise
        angles = self._calculate_exercise_angles(pose_frame.keypoints, exercise)
        
        # Determine movement state
        state = self._determine_state(angles, exercise)
        
        # Update rep count
        rep_count, quality = rep_counter.update(state, angles)
        
        # Generate feedback
        feedback = self._generate_feedback(state, angles, quality, exercise)
        
        # Calculate score
        score = self._calculate_score(exercise, rep_count, quality)
        
        return GameSignal(
            exercise=exercise,
            state=state,
            angle=angles.get('primary'),
            quality=quality,
            feedback=feedback,
            repCount=rep_count,
            score=score
        )
    
    def _calculate_exercise_angles(self, keypoints: List[Keypoint], exercise: str) -> dict:
        """
        Calculate relevant angles for the exercise
        """
        kp_dict = {kp.name: kp for kp in keypoints}
        angles = {}
        
        if exercise == "Bicep Curls":
            # Calculate elbow angle
            if all(k in kp_dict for k in ['leftShoulder', 'leftElbow', 'leftWrist']):
                angles['leftElbow'] = self.angle_calculator.calculate_angle(
                    kp_dict['leftShoulder'],
                    kp_dict['leftElbow'],
                    kp_dict['leftWrist']
                )
            if all(k in kp_dict for k in ['rightShoulder', 'rightElbow', 'rightWrist']):
                angles['rightElbow'] = self.angle_calculator.calculate_angle(
                    kp_dict['rightShoulder'],
                    kp_dict['rightElbow'],
                    kp_dict['rightWrist']
                )
            angles['primary'] = np.mean([v for v in angles.values() if v])
            
        elif exercise == "Tricep Pushdowns":
            # Calculate elbow extension
            if all(k in kp_dict for k in ['leftShoulder', 'leftElbow', 'leftWrist']):
                angles['leftElbow'] = self.angle_calculator.calculate_angle(
                    kp_dict['leftShoulder'],
                    kp_dict['leftElbow'],
                    kp_dict['leftWrist']
                )
            angles['primary'] = angles.get('leftElbow', 180)
            
        elif exercise == "Deadlift":
            # Calculate hip hinge angle
            if all(k in kp_dict for k in ['leftShoulder', 'leftHip', 'leftKnee']):
                angles['hipHinge'] = self.angle_calculator.calculate_angle(
                    kp_dict['leftShoulder'],
                    kp_dict['leftHip'],
                    kp_dict['leftKnee']
                )
            angles['primary'] = angles.get('hipHinge', 180)
            
        elif exercise == "Bench Press":
            # Calculate shoulder-elbow angle
            if all(k in kp_dict for k in ['leftShoulder', 'leftElbow', 'leftWrist']):
                angles['leftArm'] = self.angle_calculator.calculate_angle(
                    kp_dict['leftShoulder'],
                    kp_dict['leftElbow'],
                    kp_dict['leftWrist']
                )
            angles['primary'] = angles.get('leftArm', 90)
        
        return angles
    
    def _determine_state(self, angles: dict, exercise: str) -> str:
        """
        Determine movement state based on angles
        """
        primary_angle = angles.get('primary', 0)
        
        if exercise == "Bicep Curls":
            if primary_angle < 60:
                return "up"  # Contracted
            elif primary_angle > 150:
                return "down"  # Extended
            else:
                return "transitioning"
                
        elif exercise == "Tricep Pushdowns":
            if primary_angle > 170:
                return "lockout"  # Full extension
            else:
                return "down"
                
        elif exercise == "Deadlift":
            if primary_angle > 165:
                return "lockout"  # Standing
            elif primary_angle < 100:
                return "hinge"  # Hinged
            else:
                return "transitioning"
                
        elif exercise == "Bench Press":
            if primary_angle > 160:
                return "up"  # Pressed
            elif primary_angle < 90:
                return "down"  # Lowered
            else:
                return "transitioning"
        
        return "neutral"
    
    def _generate_feedback(self, state: str, angles: dict, quality: float, exercise: str) -> List[str]:
        """
        Generate real-time feedback messages
        """
        feedback = []
        
        if quality >= 0.9:
            feedback.append("Perfect form! 🔥")
        elif quality >= 0.7:
            feedback.append("Good rep!")
        elif quality < 0.5:
            feedback.append("⚠ Check your form")
        
        # Exercise-specific feedback
        if exercise == "Deadlift":
            hip_angle = angles.get('hipHinge', 180)
            if hip_angle < 80:
                feedback.append("⚠ Hinge deeper needed")
            if state == "lockout":
                feedback.append("Lock it out! 💪")
                
        elif exercise == "Bench Press":
            if state == "down":
                feedback.append("Control the descent")
            elif state == "up":
                feedback.append("Full lockout!")
        
        return feedback
    
    def _calculate_score(self, exercise: str, rep_count: int, quality: float) -> int:
        """
        Calculate game score
        """
        base_score = rep_count * 100
        quality_bonus = int(quality * 50)
        return base_score + quality_bonus
