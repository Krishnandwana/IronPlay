# IronPlay ML Pipeline

PyTorch-based machine learning pipeline for pose estimation and exercise classification.

## Setup

### Installation

```bash
cd ml
pip install -r requirements.txt
```

## Components

### 1. Pose Estimation

Uses MediaPipe for real-time pose tracking:

```python
from ml.inference.pose_estimator import PoseEstimator

estimator = PoseEstimator()
keypoints = estimator.process_image(image)
```

### 2. Exercise Classification

LSTM/CNN models for classifying exercises:

```python
from ml.models.exercise_classifier import ExerciseClassifier

classifier = ExerciseClassifier(model_path='checkpoints/model.pth')
exercise, confidence = classifier.classify(keypoints_sequence)
```

## Training

### Data Collection

Collect training data:
1. Record videos of exercises
2. Extract pose keypoints using `pose_estimator.py`
3. Save as JSON sequences

Expected data structure:
```
data/
├── train/
│   ├── bicep_curls/
│   │   ├── sequence1.json
│   │   └── sequence2.json
│   ├── deadlift/
│   └── ...
└── val/
    └── ...
```

### Training the Model

```bash
python ml/training/train_classifier.py
```

Configuration:
- Batch size: 32
- Epochs: 50
- Learning rate: 0.001
- Model: LSTM or Temporal CNN

### Model Architecture

**LSTM Model:**
- Input: Sequence of pose keypoints (30 frames)
- Hidden layers: 2 layers, 128 units
- Output: 5 classes (exercises)

**Temporal CNN:**
- Conv1D layers with pooling
- Global average pooling
- Fully connected classifier

## Testing

Test pose estimation with webcam:

```bash
python ml/inference/pose_estimator.py
```

Press 'q' to quit.

## Inference

### Real-time Inference

```python
import cv2
from ml.inference.pose_estimator import PoseEstimator

estimator = PoseEstimator()
cap = cv2.VideoCapture(0)

while cap.isOpened():
    ret, frame = cap.read()
    annotated_frame, keypoints = estimator.process_video_frame(frame)
    cv2.imshow('Pose', annotated_frame)
    
    if cv2.waitKey(5) & 0xFF == ord('q'):
        break
```

## Model Performance

Expected accuracy:
- Bicep Curls: 90%+
- Tricep Pushdowns: 85%+
- Deadlift: 92%+
- Bench Press: 88%+

## Optimization

### Mobile Deployment

For mobile deployment:
1. Convert to TorchScript
2. Optimize with quantization
3. Use TensorFlow Lite (alternative)

```python
# Convert to TorchScript
traced_model = torch.jit.trace(model, example_input)
traced_model.save('model_mobile.pt')
```

## Future Improvements

- [ ] Real-time form correction suggestions
- [ ] Temporal smoothing for more stable predictions
- [ ] Multi-person tracking
- [ ] 3D pose estimation
- [ ] Transfer learning from larger datasets
