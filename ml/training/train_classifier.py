"""
Training Script for Exercise Classification Model
"""

import torch
import torch.nn as nn
import torch.optim as optim
from torch.utils.data import Dataset, DataLoader
import numpy as np
from pathlib import Path
import logging
from typing import List, Tuple
import json

from ml.models.exercise_classifier import ExerciseLSTM, TemporalCNN

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)


class ExerciseDataset(Dataset):
    """
    Dataset for exercise classification
    """
    
    def __init__(self, data_dir: str, sequence_length: int = 30):
        """
        Args:
            data_dir: Directory containing training data
            sequence_length: Length of pose sequence
        """
        self.data_dir = Path(data_dir)
        self.sequence_length = sequence_length
        self.samples = []
        
        # Load data
        self._load_data()
    
    def _load_data(self):
        """
        Load training data from directory
        Expected structure:
        data_dir/
            bicep_curls/
                sequence1.json
                sequence2.json
            deadlift/
                sequence1.json
            ...
        """
        exercise_dirs = {
            'bicep_curls': 0,
            'tricep_pushdowns': 1,
            'deadlift': 2,
            'bench_press': 3,
            'unknown': 4,
        }
        
        for exercise_name, label in exercise_dirs.items():
            exercise_dir = self.data_dir / exercise_name
            if not exercise_dir.exists():
                logger.warning(f"Directory not found: {exercise_dir}")
                continue
            
            for json_file in exercise_dir.glob('*.json'):
                with open(json_file, 'r') as f:
                    sequence_data = json.load(f)
                    self.samples.append((sequence_data, label))
        
        logger.info(f"Loaded {len(self.samples)} training samples")
    
    def __len__(self):
        return len(self.samples)
    
    def __getitem__(self, idx):
        sequence_data, label = self.samples[idx]
        
        # Convert keypoints to features
        features = []
        for frame in sequence_data:
            frame_features = []
            for kp in frame['keypoints']:
                frame_features.extend([kp['x'], kp['y']])
            features.append(frame_features)
        
        # Pad or truncate to sequence_length
        if len(features) < self.sequence_length:
            # Pad with zeros
            padding = [[0] * len(features[0])] * (self.sequence_length - len(features))
            features.extend(padding)
        else:
            # Truncate
            features = features[:self.sequence_length]
        
        features_tensor = torch.tensor(features, dtype=torch.float32)
        label_tensor = torch.tensor(label, dtype=torch.long)
        
        return features_tensor, label_tensor


class Trainer:
    """
    Trainer for exercise classification model
    """
    
    def __init__(
        self,
        model: nn.Module,
        train_loader: DataLoader,
        val_loader: DataLoader = None,
        device: str = 'cpu',
        learning_rate: float = 0.001,
    ):
        self.model = model.to(device)
        self.train_loader = train_loader
        self.val_loader = val_loader
        self.device = torch.device(device)
        
        self.criterion = nn.CrossEntropyLoss()
        self.optimizer = optim.Adam(model.parameters(), lr=learning_rate)
        self.scheduler = optim.lr_scheduler.ReduceLROnPlateau(
            self.optimizer, mode='min', patience=3, factor=0.5
        )
        
        logger.info(f"Trainer initialized on device: {device}")
    
    def train_epoch(self) -> Tuple[float, float]:
        """
        Train for one epoch
        """
        self.model.train()
        total_loss = 0.0
        correct = 0
        total = 0
        
        for batch_idx, (data, target) in enumerate(self.train_loader):
            data, target = data.to(self.device), target.to(self.device)
            
            # Zero gradients
            self.optimizer.zero_grad()
            
            # Forward pass
            output = self.model(data)
            loss = self.criterion(output, target)
            
            # Backward pass
            loss.backward()
            self.optimizer.step()
            
            # Statistics
            total_loss += loss.item()
            _, predicted = torch.max(output.data, 1)
            total += target.size(0)
            correct += (predicted == target).sum().item()
            
            if batch_idx % 10 == 0:
                logger.info(f"Batch {batch_idx}/{len(self.train_loader)}, Loss: {loss.item():.4f}")
        
        avg_loss = total_loss / len(self.train_loader)
        accuracy = 100 * correct / total
        
        return avg_loss, accuracy
    
    def validate(self) -> Tuple[float, float]:
        """
        Validate model
        """
        if self.val_loader is None:
            return 0.0, 0.0
        
        self.model.eval()
        total_loss = 0.0
        correct = 0
        total = 0
        
        with torch.no_grad():
            for data, target in self.val_loader:
                data, target = data.to(self.device), target.to(self.device)
                
                output = self.model(data)
                loss = self.criterion(output, target)
                
                total_loss += loss.item()
                _, predicted = torch.max(output.data, 1)
                total += target.size(0)
                correct += (predicted == target).sum().item()
        
        avg_loss = total_loss / len(self.val_loader)
        accuracy = 100 * correct / total
        
        return avg_loss, accuracy
    
    def train(self, num_epochs: int, save_path: str | None = None):
        """
        Full training loop
        """
        best_val_loss = float('inf')
        
        for epoch in range(num_epochs):
            logger.info(f"\nEpoch {epoch+1}/{num_epochs}")
            
            # Train
            train_loss, train_acc = self.train_epoch()
            logger.info(f"Train Loss: {train_loss:.4f}, Train Acc: {train_acc:.2f}%")
            
            # Validate
            if self.val_loader:
                val_loss, val_acc = self.validate()
                logger.info(f"Val Loss: {val_loss:.4f}, Val Acc: {val_acc:.2f}%")
                
                # Learning rate scheduling
                self.scheduler.step(val_loss)
                
                # Save best model
                if save_path and val_loss < best_val_loss:
                    best_val_loss = val_loss
                    torch.save(self.model.state_dict(), save_path)
                    logger.info(f"Saved best model to {save_path}")
        
        logger.info("Training completed!")


def main():
    """
    Main training script
    """
    # Hyperparameters
    BATCH_SIZE = 32
    NUM_EPOCHS = 50
    LEARNING_RATE = 0.001
    SEQUENCE_LENGTH = 30
    DEVICE = 'cuda' if torch.cuda.is_available() else 'cpu'
    
    # Create datasets
    train_dataset = ExerciseDataset('data/train', sequence_length=SEQUENCE_LENGTH)
    val_dataset = ExerciseDataset('data/val', sequence_length=SEQUENCE_LENGTH)
    
    train_loader = DataLoader(train_dataset, batch_size=BATCH_SIZE, shuffle=True)
    val_loader = DataLoader(val_dataset, batch_size=BATCH_SIZE, shuffle=False)
    
    # Create model
    model = ExerciseLSTM()
    # OR: model = TemporalCNN()
    
    # Train
    trainer = Trainer(
        model=model,
        train_loader=train_loader,
        val_loader=val_loader,
        device=DEVICE,
        learning_rate=LEARNING_RATE,
    )
    
    trainer.train(
        num_epochs=NUM_EPOCHS,
        save_path='checkpoints/exercise_classifier_best.pth'
    )


if __name__ == "__main__":
    main()
