"""
Pose Estimator
Uses MediaPipe for real-time pose estimation
"""

import mediapipe as mp
import cv2
import numpy as np
from typing import List, Dict, Optional
import logging

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

class PoseEstimator:
    """
    Real-time pose estimation using MediaPipe
    """
    
    def __init__(
        self,
        min_detection_confidence: float = 0.5,
        min_tracking_confidence: float = 0.5,
        model_complexity: int = 1,
    ):
        """
        Initialize MediaPipe Pose
        
        Args:
            min_detection_confidence: Minimum confidence for pose detection
            min_tracking_confidence: Minimum confidence for pose tracking
            model_complexity: 0=Lite, 1=Full, 2=Heavy
        """
        self.mp_pose = mp.solutions.pose
        self.mp_drawing = mp.solutions.drawing_utils
        self.mp_drawing_styles = mp.solutions.drawing_styles
        
        self.pose = self.mp_pose.Pose(
            min_detection_confidence=min_detection_confidence,
            min_tracking_confidence=min_tracking_confidence,
            model_complexity=model_complexity,
        )
        
        # Keypoint names mapping
        self.keypoint_names = [
            'nose', 'leftEyeInner', 'leftEye', 'leftEyeOuter',
            'rightEyeInner', 'rightEye', 'rightEyeOuter',
            'leftEar', 'rightEar', 'mouthLeft', 'mouthRight',
            'leftShoulder', 'rightShoulder',
            'leftElbow', 'rightElbow',
            'leftWrist', 'rightWrist',
            'leftPinky', 'rightPinky',
            'leftIndex', 'rightIndex',
            'leftThumb', 'rightThumb',
            'leftHip', 'rightHip',
            'leftKnee', 'rightKnee',
            'leftAnkle', 'rightAnkle',
            'leftHeel', 'rightHeel',
            'leftFootIndex', 'rightFootIndex',
        ]
        
        logger.info("PoseEstimator initialized with MediaPipe")
    
    def process_image(self, image: np.ndarray) -> Optional[Dict]:
        """
        Process a single image and extract pose keypoints
        
        Args:
            image: Input image (BGR format from OpenCV)
            
        Returns:
            Dictionary containing keypoints and landmarks
        """
        # Convert BGR to RGB
        image_rgb = cv2.cvtColor(image, cv2.COLOR_BGR2RGB)
        
        # Process the image
        results = self.pose.process(image_rgb)
        
        if not results.pose_landmarks:
            return None
        
        # Extract keypoints
        keypoints = self._extract_keypoints(results.pose_landmarks)
        
        return {
            'keypoints': keypoints,
            'landmarks': results.pose_landmarks,
            'world_landmarks': results.pose_world_landmarks,
        }
    
    def _extract_keypoints(self, landmarks) -> List[Dict]:
        """
        Extract keypoints from MediaPipe landmarks
        """
        keypoints = []
        
        for idx, landmark in enumerate(landmarks.landmark):
            if idx < len(self.keypoint_names):
                keypoints.append({
                    'name': self.keypoint_names[idx],
                    'x': landmark.x,
                    'y': landmark.y,
                    'z': landmark.z,
                    'confidence': landmark.visibility,
                })
        
        return keypoints
    
    def draw_landmarks(self, image: np.ndarray, landmarks) -> np.ndarray:
        """
        Draw pose landmarks on image
        """
        annotated_image = image.copy()
        
        self.mp_drawing.draw_landmarks(
            annotated_image,
            landmarks,
            self.mp_pose.POSE_CONNECTIONS,
            landmark_drawing_spec=self.mp_drawing_styles.get_default_pose_landmarks_style()
        )
        
        return annotated_image
    
    def process_video_frame(self, frame: np.ndarray, draw: bool = True) -> tuple:
        """
        Process a video frame
        
        Returns:
            (processed_frame, keypoints)
        """
        result = self.process_image(frame)
        
        if result is None:
            return frame, None
        
        if draw:
            frame = self.draw_landmarks(frame, result['landmarks'])
        
        return frame, result['keypoints']
    
    def __del__(self):
        """Cleanup"""
        self.pose.close()


def main():
    """
    Test pose estimator with webcam
    """
    estimator = PoseEstimator()
    
    # Open webcam
    cap = cv2.VideoCapture(0)
    
    logger.info("Press 'q' to quit")
    
    while cap.isOpened():
        ret, frame = cap.read()
        if not ret:
            break
        
        # Process frame
        annotated_frame, keypoints = estimator.process_video_frame(frame)
        
        # Display frame
        cv2.imshow('IronPlay - Pose Estimation', annotated_frame)
        
        # Print keypoint info
        if keypoints:
            logger.info(f"Detected {len(keypoints)} keypoints")
        
        # Quit on 'q' key
        if cv2.waitKey(5) & 0xFF == ord('q'):
            break
    
    cap.release()
    cv2.destroyAllWindows()


if __name__ == "__main__":
    main()
