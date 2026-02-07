"""
Exercise Classification Model
LSTM-based model for classifying exercises from pose sequences
"""

import torch
import torch.nn as nn
import torch.nn.functional as F
from typing import List, Tuple
import numpy as np

class ExerciseLSTM(nn.Module):
    """
    LSTM model for exercise classification
    """
    
    def __init__(
        self,
        input_size: int = 66,  # 33 keypoints * 2 (x, y)
        hidden_size: int = 128,
        num_layers: int = 2,
        num_classes: int = 5,  # bicep_curl, tricep_pushdown, deadlift, bench_press, unknown
        dropout: float = 0.3,
    ):
        super(ExerciseLSTM, self).__init__()
        
        self.hidden_size = hidden_size
        self.num_layers = num_layers
        
        # LSTM layers
        self.lstm = nn.LSTM(
            input_size=input_size,
            hidden_size=hidden_size,
            num_layers=num_layers,
            batch_first=True,
            dropout=dropout if num_layers > 1 else 0,
            bidirectional=True,
        )
        
        # Fully connected layers
        self.fc1 = nn.Linear(hidden_size * 2, 64)  # *2 for bidirectional
        self.dropout = nn.Dropout(dropout)
        self.fc2 = nn.Linear(64, num_classes)
        
    def forward(self, x):
        """
        Forward pass
        
        Args:
            x: Input tensor of shape (batch_size, sequence_length, input_size)
            
        Returns:
            Output tensor of shape (batch_size, num_classes)
        """
        # LSTM
        lstm_out, (hidden, cell) = self.lstm(x)
        
        # Take the last output
        last_output = lstm_out[:, -1, :]
        
        # Fully connected layers
        out = F.relu(self.fc1(last_output))
        out = self.dropout(out)
        out = self.fc2(out)
        
        return out


class TemporalCNN(nn.Module):
    """
    Temporal CNN for exercise classification
    Alternative to LSTM
    """
    
    def __init__(
        self,
        input_channels: int = 66,
        num_classes: int = 5,
    ):
        super(TemporalCNN, self).__init__()
        
        # Temporal convolution layers
        self.conv1 = nn.Conv1d(input_channels, 128, kernel_size=3, padding=1)
        self.bn1 = nn.BatchNorm1d(128)
        self.pool1 = nn.MaxPool1d(2)
        
        self.conv2 = nn.Conv1d(128, 256, kernel_size=3, padding=1)
        self.bn2 = nn.BatchNorm1d(256)
        self.pool2 = nn.MaxPool1d(2)
        
        self.conv3 = nn.Conv1d(256, 512, kernel_size=3, padding=1)
        self.bn3 = nn.BatchNorm1d(512)
        
        # Global average pooling
        self.global_pool = nn.AdaptiveAvgPool1d(1)
        
        # Fully connected layers
        self.fc1 = nn.Linear(512, 128)
        self.dropout = nn.Dropout(0.3)
        self.fc2 = nn.Linear(128, num_classes)
        
    def forward(self, x):
        """
        Forward pass
        
        Args:
            x: Input tensor of shape (batch_size, sequence_length, input_channels)
            
        Returns:
            Output tensor of shape (batch_size, num_classes)
        """
        # Transpose for Conv1d: (batch, channels, sequence)
        x = x.transpose(1, 2)
        
        # Convolution layers
        x = self.pool1(F.relu(self.bn1(self.conv1(x))))
        x = self.pool2(F.relu(self.bn2(self.conv2(x))))
        x = F.relu(self.bn3(self.conv3(x)))
        
        # Global pooling
        x = self.global_pool(x).squeeze(-1)
        
        # Fully connected layers
        x = F.relu(self.fc1(x))
        x = self.dropout(x)
        x = self.fc2(x)
        
        return x


class ExerciseClassifier:
    """
    Exercise classifier with trained model
    """
    
    EXERCISES = [
        'Bicep Curls',
        'Tricep Pushdowns',
        'Deadlift',
        'Bench Press',
        'Unknown',
    ]
    
    def __init__(
        self,
        model_path: str | None = None,
        model_type: str = 'lstm',
        device: str = 'cpu',
    ):
        """
        Initialize classifier
        
        Args:
            model_path: Path to trained model weights
            model_type: 'lstm' or 'cnn'
            device: 'cpu' or 'cuda'
        """
        self.device = torch.device(device)
        
        # Create model
        if model_type == 'lstm':
            self.model = ExerciseLSTM()
        else:
            self.model = TemporalCNN()
        
        self.model.to(self.device)
        
        # Load weights if provided
        if model_path:
            self.model.load_state_dict(torch.load(model_path, map_location=self.device))
        
        self.model.eval()
    
    def preprocess_keypoints(self, keypoints_sequence: List[List[dict]]) -> torch.Tensor:
        """
        Preprocess keypoints sequence for model input
        
        Args:
            keypoints_sequence: List of frames, each frame is list of keypoint dicts
            
        Returns:
            Tensor of shape (1, sequence_length, num_features)
        """
        features = []
        
        for frame_keypoints in keypoints_sequence:
            frame_features = []
            for kp in frame_keypoints:
                frame_features.extend([kp['x'], kp['y']])
            features.append(frame_features)
        
        # Convert to tensor
        tensor = torch.tensor(features, dtype=torch.float32).unsqueeze(0)
        
        return tensor.to(self.device)
    
    def classify(self, keypoints_sequence: List[List[dict]]) -> Tuple[str, float]:
        """
        Classify exercise from keypoints sequence
        
        Returns:
            (exercise_name, confidence)
        """
        # Preprocess
        input_tensor = self.preprocess_keypoints(keypoints_sequence)
        
        # Inference
        with torch.no_grad():
            output = self.model(input_tensor)
            probabilities = F.softmax(output, dim=1)
            confidence, predicted = torch.max(probabilities, 1)
        
        exercise = self.EXERCISES[predicted.item()]
        confidence_value = confidence.item()
        
        return exercise, confidence_value


def test_models():
    """
    Test model architectures
    """
    # Test LSTM
    lstm_model = ExerciseLSTM()
    test_input = torch.randn(2, 30, 66)  # batch_size=2, seq_len=30, features=66
    lstm_output = lstm_model(test_input)
    print(f"LSTM output shape: {lstm_output.shape}")
    
    # Test Temporal CNN
    cnn_model = TemporalCNN()
    cnn_output = cnn_model(test_input)
    print(f"Temporal CNN output shape: {cnn_output.shape}")


if __name__ == "__main__":
    test_models()
