import os
import random
import numpy as np
import librosa
import pickle
import tensorflow as tf
from tensorflow.keras.models import Sequential
from tensorflow.keras.layers import (
    Conv2D, AveragePooling2D, BatchNormalization,
    Bidirectional, LSTM, Dense, Dropout,
    TimeDistributed, Flatten
)
from tensorflow.keras.callbacks import EarlyStopping, ReduceLROnPlateau, ModelCheckpoint
from tensorflow.keras.utils import to_categorical
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import LabelEncoder
from sklearn.utils.class_weight import compute_class_weight
import logging


logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(message)s"
)
logger = logging.getLogger(__name__)



SEED = 42
random.seed(SEED)
np.random.seed(SEED)
tf.random.set_seed(SEED)

SAMPLE_RATE: int = 22050
MAX_DURATION_SEC: int = 10
MAX_SAMPLES: int = SAMPLE_RATE * MAX_DURATION_SEC
N_MELS: int = 128
HOP_LENGTH: int = 256


_THIS_DIR = os.path.dirname(os.path.abspath(__file__))
DATASET_DIR = os.path.join(_THIS_DIR, "D:\VoiceVeritas\dataset")
MODEL_DIR = os.path.join(_THIS_DIR, "model")
MODEL_SAVE_PATH = os.path.join(MODEL_DIR, "cnn_lstm_audio_classifier.h5")
ENCODER_SAVE_PATH = os.path.join(MODEL_DIR, "label_encoder.pkl")

os.makedirs(MODEL_DIR, exist_ok=True)

def safe_normalize(audio: np.ndarray) -> np.ndarray:
    """
    Z-score normalize audio. Returns zeros for silent/near-silent segments
    instead of crashing with divide-by-zero.
    This is the SAME function logic used in app.py — keep them in sync.
    """
    std = np.std(audio)
    if std < 1e-9:
        return np.zeros_like(audio)
    return (audio - np.mean(audio)) / std


def audio_to_mel(segment: np.ndarray) -> np.ndarray:
    """
    Convert one audio segment to a normalized mel spectrogram.
    Returns shape: (n_mels, time_frames).
    This is the SAME logic used in app.py — keep them in sync.
    """
    normalized = safe_normalize(segment)
    mel = librosa.feature.melspectrogram(
        y=normalized, sr=SAMPLE_RATE, n_mels=N_MELS, hop_length=HOP_LENGTH
    )
    mel_db = librosa.power_to_db(mel, ref=np.max)

    mel_std = np.std(mel_db)
    if mel_std > 1e-9:
        mel_db = (mel_db - np.mean(mel_db)) / mel_std

    return mel_db

def add_gaussian_noise(audio: np.ndarray, noise_factor: float = 0.005) -> np.ndarray:
    """Add low-level white noise to simulate recording artifacts."""
    noise = np.random.randn(len(audio))
    return audio + noise_factor * noise


def time_stretch(audio: np.ndarray) -> np.ndarray:
    """
    Randomly stretch or compress time by ±20%.
    Simulates speed differences between real and synthetic voices.
    """
    rate = np.random.uniform(0.8, 1.2)
    stretched = librosa.effects.time_stretch(audio, rate=rate)
    if len(stretched) < len(audio):
        stretched = np.pad(stretched, (0, len(audio) - len(stretched)), mode="constant")
    else:
        stretched = stretched[:len(audio)]
    return stretched


def pitch_shift(audio: np.ndarray) -> np.ndarray:
    """
    Randomly shift pitch by ±2 semitones.
    Simulates voice synthesis artifacts and codec processing.
    """
    steps = np.random.uniform(-2, 2)
    return librosa.effects.pitch_shift(audio, sr=SAMPLE_RATE, n_steps=steps)


def augment_audio(audio: np.ndarray, augment: bool = True) -> np.ndarray:
    """
    Apply random augmentations with 40% probability each.
    Pass augment=False for validation/test data — never augment those.
    """
    if not augment:
        return audio
    if np.random.rand() < 0.4:
        audio = add_gaussian_noise(audio)
    if np.random.rand() < 0.4:
        audio = time_stretch(audio)
    if np.random.rand() < 0.4:
        audio = pitch_shift(audio)
    return audio


def validate_dataset(directory: str) -> None:
    """Raise early with a clear message if the dataset looks wrong."""
    if not os.path.exists(directory):
        raise FileNotFoundError(
            f"Dataset directory not found: '{directory}'\n"
            "Expected structure: Dataset/fake/ and Dataset/real/"
        )
    subdirs = [d for d in os.listdir(directory) if os.path.isdir(os.path.join(directory, d))]
    if len(subdirs) < 2:
        raise ValueError(
            f"Expected at least 2 class folders in '{directory}', found: {subdirs}\n"
            "Each folder name becomes a class label (e.g. 'fake', 'real')."
        )
    logger.info("Dataset validated. Classes found: %s", subdirs)


def load_dataset(directory: str, augment_train: bool = True):
    """
    Load all audio files from class subdirectories.

    Each file is:
      1. Loaded at SAMPLE_RATE
      2. Padded or trimmed to MAX_SAMPLES
      3. Optionally augmented (training only)
      4. Converted to mel spectrogram

    Returns:
      spectrograms: np.ndarray shape (N, n_mels, time_frames)
      labels: np.ndarray of string labels
    """
    spectrograms, labels = [], []
    skipped = 0

    for class_label in sorted(os.listdir(directory)):
        class_dir = os.path.join(directory, class_label)
        if not os.path.isdir(class_dir):
            continue

        files = [f for f in os.listdir(class_dir)
                 if f.lower().endswith((".wav", ".mp3", ".flac", ".ogg"))]
        logger.info("Loading class '%s': %d files", class_label, len(files))

        for filename in files:
            filepath = os.path.join(class_dir, filename)
            try:
                audio, _ = librosa.load(filepath, sr=SAMPLE_RATE)

                if len(audio) < MAX_SAMPLES:
                    audio = np.pad(audio, (0, MAX_SAMPLES - len(audio)), mode="constant")
                else:
                    audio = audio[:MAX_SAMPLES]

                audio = augment_audio(audio, augment=augment_train)

                mel = audio_to_mel(audio)
                spectrograms.append(mel)
                labels.append(class_label)

            except Exception as exc:
                logger.warning("Skipped '%s': %s", filepath, exc)
                skipped += 1

    if skipped > 0:
        logger.warning("Skipped %d files due to load errors.", skipped)

    logger.info("Total loaded: %d samples", len(spectrograms))
    return np.array(spectrograms), np.array(labels)


def build_model(input_shape: tuple, num_classes: int) -> tf.keras.Model:
    """
    CNN-BiLSTM classifier for mel spectrogram inputs.

    Architecture:
      3x [Conv2D → BatchNorm → AveragePooling]
      TimeDistributed(Flatten) → reshape for sequence modeling
      Bidirectional LSTM
      Dense → Dropout → Softmax output
    """
    model = Sequential([
        
        Conv2D(32, (3, 3), activation="relu", padding="same", input_shape=input_shape),
        BatchNormalization(),
        AveragePooling2D((2, 2)),


        Conv2D(64, (3, 3), activation="relu", padding="same"),
        BatchNormalization(),
        AveragePooling2D((2, 2)),

    
        Conv2D(128, (3, 3), activation="relu", padding="same"),
        BatchNormalization(),
        AveragePooling2D((2, 2)),


        TimeDistributed(Flatten()),


        Bidirectional(LSTM(128, return_sequences=False)),


        Dense(128, activation="relu"),
        Dropout(0.5),
        Dense(num_classes, activation="softmax"),
    ])

    model.compile(
        optimizer="adam",
        loss="categorical_crossentropy",
        metrics=["accuracy"]
    )
    return model



if __name__ == "__main__":

    validate_dataset(DATASET_DIR)


    logger.info("Loading dataset from: %s", DATASET_DIR)
    spectrograms, labels = load_dataset(DATASET_DIR, augment_train=True)

    if len(spectrograms) == 0:
        raise RuntimeError("No audio files were loaded. Check your dataset directory.")

    logger.info("Spectrogram shape per sample: %s", spectrograms[0].shape)

    
    le = LabelEncoder()
    y_encoded = le.fit_transform(labels)
    y_categorical = to_categorical(y_encoded)

    with open(ENCODER_SAVE_PATH, "wb") as f:
        pickle.dump(le, f)
    logger.info("Label encoder saved. Classes: %s", le.classes_)

   
    X = spectrograms[..., np.newaxis]
    X_train, X_test, y_train, y_test = train_test_split(
        X, y_categorical, test_size=0.2, random_state=SEED, stratify=y_encoded
    )
    logger.info("Train: %s | Test: %s", X_train.shape, X_test.shape)


    class_weights_array = compute_class_weight(
        class_weight="balanced",
        classes=np.unique(y_encoded),
        y=y_encoded
    )
    class_weights = dict(enumerate(class_weights_array))
    logger.info("Class weights: %s", class_weights)

    model = build_model(X_train.shape[1:], y_train.shape[1])
    model.summary()

    
    callbacks = [
        EarlyStopping(
            monitor="val_loss",
            patience=5,
            restore_best_weights=True,
            verbose=1
        ),
        ReduceLROnPlateau(
            monitor="val_loss",
            factor=0.5,
            patience=3,
            min_lr=1e-6,
            verbose=1
        ),
        ModelCheckpoint(
            filepath=MODEL_SAVE_PATH,
            monitor="val_accuracy",
            save_best_only=True,
            verbose=1
        ),
    ]
    logger.info("Starting training...")
    history = model.fit(
        X_train, y_train,
        epochs=50,                      
        batch_size=32,
        validation_data=(X_test, y_test),
        class_weight=class_weights,     
        callbacks=callbacks,
        verbose=1
    )

    loss, acc = model.evaluate(X_test, y_test, verbose=0)
    logger.info("Final Test Accuracy: %.4f | Loss: %.4f", acc, loss)

    logger.info("Model saved to: %s", MODEL_SAVE_PATH)
    logger.info("Training complete.")