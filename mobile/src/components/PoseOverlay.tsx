/**
 * Pose Overlay Component
 * Renders AR skeleton overlay on camera feed
 */

import React from 'react';
import { View, StyleSheet, Dimensions } from 'react-native';
import Svg, { Line, Circle } from 'react-native-svg';
import { theme } from '../styles/theme';
import { Keypoint } from '../services/api';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

interface PoseOverlayProps {
  keypoints: Keypoint[];
  exerciseType: string;
}

// Skeleton connections
const POSE_CONNECTIONS = [
  ['leftShoulder', 'rightShoulder'],
  ['leftShoulder', 'leftElbow'],
  ['leftElbow', 'leftWrist'],
  ['rightShoulder', 'rightElbow'],
  ['rightElbow', 'rightWrist'],
  ['leftShoulder', 'leftHip'],
  ['rightShoulder', 'rightHip'],
  ['leftHip', 'rightHip'],
  ['leftHip', 'leftKnee'],
  ['leftKnee', 'leftAnkle'],
  ['rightHip', 'rightKnee'],
  ['rightKnee', 'rightAnkle'],
];

// Highlight specific joints based on exercise
const EXERCISE_FOCUS_JOINTS: { [key: string]: string[] } = {
  'Bicep Curls': ['leftElbow', 'rightElbow', 'leftWrist', 'rightWrist'],
  'Tricep Pushdowns': ['leftElbow', 'rightElbow', 'leftShoulder', 'rightShoulder'],
  'Deadlift': ['leftHip', 'rightHip', 'leftKnee', 'rightKnee'],
  'Bench Press': ['leftElbow', 'rightElbow', 'leftWrist', 'rightWrist', 'leftShoulder', 'rightShoulder'],
};

export default function PoseOverlay({ keypoints, exerciseType }: PoseOverlayProps) {
  if (!keypoints || keypoints.length === 0) {
    return null;
  }

  const focusJoints = EXERCISE_FOCUS_JOINTS[exerciseType] || [];

  // Convert normalized coordinates to screen coordinates
  const getScreenCoords = (keypoint: Keypoint) => {
    return {
      x: keypoint.x * SCREEN_WIDTH,
      y: keypoint.y * SCREEN_HEIGHT,
    };
  };

  // Find keypoint by name
  const findKeypoint = (name: string) => {
    return keypoints.find(kp => kp.name === name);
  };

  // Render connections between joints
  const renderConnections = () => {
    return POSE_CONNECTIONS.map((connection, index) => {
      const [startName, endName] = connection;
      const startKp = findKeypoint(startName);
      const endKp = findKeypoint(endName);

      if (!startKp || !endKp || startKp.confidence < 0.5 || endKp.confidence < 0.5) {
        return null;
      }

      const start = getScreenCoords(startKp);
      const end = getScreenCoords(endKp);

      // Highlight connections involving focus joints
      const isFocusConnection = focusJoints.includes(startName) || focusJoints.includes(endName);

      return (
        <Line
          key={`connection-${index}`}
          x1={start.x}
          y1={start.y}
          x2={end.x}
          y2={end.y}
          stroke={isFocusConnection ? theme.colors.primary : 'rgba(255, 255, 255, 0.4)'}
          strokeWidth={isFocusConnection ? 4 : 2}
          strokeLinecap="round"
        />
      );
    });
  };

  // Render joint dots
  const renderJoints = () => {
    return keypoints.map((keypoint, index) => {
      if (keypoint.confidence < 0.5) {
        return null;
      }

      const { x, y } = getScreenCoords(keypoint);
      const isFocusJoint = focusJoints.includes(keypoint.name);

      return (
        <Circle
          key={`joint-${index}`}
          cx={x}
          cy={y}
          r={isFocusJoint ? 8 : 5}
          fill={isFocusJoint ? theme.colors.primary : 'rgba(255, 255, 255, 0.7)'}
          stroke={isFocusJoint ? '#FFFFFF' : 'transparent'}
          strokeWidth={isFocusJoint ? 2 : 0}
        />
      );
    });
  };

  return (
    <View style={styles.container} pointerEvents="none">
      <Svg width={SCREEN_WIDTH} height={SCREEN_HEIGHT}>
        {/* Draw connections first (behind joints) */}
        {renderConnections()}
        {/* Draw joints on top */}
        {renderJoints()}
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 10,
  },
});
