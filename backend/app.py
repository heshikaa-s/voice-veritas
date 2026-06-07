import os
import uuid
import logging

import numpy as np
import librosa
import pickle
from flask import Flask, request, jsonify
from flask_cors import CORS
from tensorflow.keras.models import load_model

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(name)s: %(message)s"
)
logger = logging.getLogger(__name__)


SAMPLE_RATE: int = 22050
MAX_DURATION_SEC: int = 10
MAX_SAMPLES: int = SAMPLE_RATE * MAX_DURATION_SEC
N_MELS: int = 128
HOP_LENGTH: int = 256
WINDOW_HOP_SAMPLES: int = SAMPLE_RATE * 5

TEMP_DIR: str = "temp"
ALLOWED_EXTENSIONS: set = {"wav", "mp3", "flac", "ogg", "m4a"}
MAX_UPLOAD_BYTES: int = 50 * 1024 * 1024

MODEL_PATH: str = "model/cnn_lstm_audio_classifier.h5"
ENCODER_PATH: str = "model/label_encoder.pkl"


def create_app() -> Flask:
    app = Flask(__name__)
    CORS(app, origins=["http://localhost:3000"])
    _register_routes(app)
    return app


def _load_artifacts():
    if not os.path.exists(MODEL_PATH):
        raise FileNotFoundError(
            f"Model not found at '{MODEL_PATH}'. Run train_model.py first."
        )
    if not os.path.exists(ENCODER_PATH):
        raise FileNotFoundError(
            f"Encoder not found at '{ENCODER_PATH}'. Run train_model.py first."
        )
    model = load_model(MODEL_PATH)
    with open(ENCODER_PATH, "rb") as f:
        label_encoder = pickle.load(f)
    logger.info("Model loaded. Classes: %s", label_encoder.classes_)
    return model, label_encoder


try:
    _model, _label_encoder = _load_artifacts()
    _input_shape = _model.input_shape
    if len(_input_shape) != 4:
        raise ValueError(f"Expected 4D model input, got: {_input_shape}")
    _SPEC_WIDTH: int = _input_shape[2]
    logger.info(
        "Model input shape: %s -> spectrogram width=%d", _input_shape, _SPEC_WIDTH
    )
except Exception as exc:
    logger.critical("STARTUP FAILED: %s", exc)
    raise


def safe_normalize(audio: np.ndarray) -> np.ndarray:
    """
    Z-score normalize. Returns zeros for silent segments instead of NaN.
    MUST match safe_normalize() in train_model.py exactly.
    """
    std = np.std(audio)
    if std < 1e-9:
        logger.debug("Near-silent segment detected - returning zeros.")
        return np.zeros_like(audio)
    return (audio - np.mean(audio)) / std


def _segment_to_mel(segment: np.ndarray) -> np.ndarray:
    """
    Convert audio segment to model-ready mel spectrogram tensor.
    Preprocessing MUST match audio_to_mel() in train_model.py.
    Returns shape: (1, n_mels, spec_width, 1)
    """
    normalized = safe_normalize(segment)

    mel = librosa.feature.melspectrogram(
        y=normalized, sr=SAMPLE_RATE, n_mels=N_MELS, hop_length=HOP_LENGTH
    )
    mel_db = librosa.power_to_db(mel, ref=np.max)

    mel_std = np.std(mel_db)
    if mel_std > 1e-9:
        mel_db = (mel_db - np.mean(mel_db)) / mel_std

    if mel_db.shape[1] < _SPEC_WIDTH:
        mel_db = np.pad(
            mel_db,
            ((0, 0), (0, _SPEC_WIDTH - mel_db.shape[1])),
            mode="constant"
        )
    else:
        mel_db = mel_db[:, :_SPEC_WIDTH]

    return mel_db[np.newaxis, ..., np.newaxis]


def _pad_audio(audio: np.ndarray) -> np.ndarray:
    """
    Extend short audio clips to MAX_SAMPLES by TILING (looping).

    WHY TILING INSTEAD OF ZERO-PADDING:
    Your model was trained on 10-second audio windows. When a 4-second
    clip arrives, zero-padding produces 6 seconds of pure silence at the
    end - a pattern the model has NEVER seen during training. The model
    has no idea what to do with it and defaults to its dominant class (Fake).

    Tiling repeats the real audio content to fill the window:
      4s clip -> [audio][audio][first 2s] = 10s of real audio patterns
    This gives the model input that actually resembles its training data.

    Before (zero-pad): [1,2,3,4, 0,0,0,0,0,0]  <- model confused
    After  (tiling):   [1,2,3,4, 1,2,3,4, 1,2]  <- model can read this
    """
    repeats = int(np.ceil(MAX_SAMPLES / len(audio)))
    tiled = np.tile(audio, repeats)
    return tiled[:MAX_SAMPLES]


def _run_inference(audio: np.ndarray) -> tuple[str, float]:
    """
    Sliding-window inference over full audio array.
    Averages softmax probabilities across all windows (ensemble).
    Returns (label, confidence 0-1).
    """

    if len(audio) < MAX_SAMPLES:
        logger.info(
            "Short clip detected (%.1fs) - tiling to %.1fs",
            len(audio) / SAMPLE_RATE,
            MAX_SAMPLES / SAMPLE_RATE
        )
        audio = _pad_audio(audio)

    window_predictions = []
    start_positions = list(range(0, len(audio) - MAX_SAMPLES + 1, WINDOW_HOP_SAMPLES))

    if not start_positions:
        start_positions = [0]

    for start in start_positions:
        segment = audio[start: start + MAX_SAMPLES]
        mel_tensor = _segment_to_mel(segment)
        probs = _model.predict(mel_tensor, verbose=0)

        if np.any(np.isnan(probs)):
            logger.warning(
                "NaN prediction on window at sample %d - skipping.", start
            )
            continue

        window_predictions.append(probs[0])

    if not window_predictions:
        raise ValueError(
            "All inference windows produced NaN. "
            "Audio may be entirely silent or corrupted."
        )

    avg_probs = np.mean(window_predictions, axis=0)
    predicted_index = int(np.argmax(avg_probs))
    confidence = float(np.max(avg_probs))
    label = _label_encoder.inverse_transform([predicted_index])[0]

    return label, confidence


def _allowed_file(filename: str) -> bool:
    return (
        "." in filename
        and filename.rsplit(".", 1)[1].lower() in ALLOWED_EXTENSIONS
    )


def _register_routes(app: Flask) -> None:

    @app.route("/health", methods=["GET"])
    def health():
        return jsonify({
            "status": "ok",
            "model_classes": _label_encoder.classes_.tolist()
        }), 200

    @app.route("/predict", methods=["POST"])
    def predict():
        if "audio" not in request.files:
            return jsonify({
                "error": "No audio file provided. Send field name 'audio'."
            }), 400

        file = request.files["audio"]

        if not file.filename:
            return jsonify({"error": "File has no name."}), 400

        if not _allowed_file(file.filename):
            return jsonify({
                "error": f"File type not allowed. "
                         f"Accepted: {', '.join(ALLOWED_EXTENSIONS)}"
            }), 415

        content_length = request.content_length
        if content_length and content_length > MAX_UPLOAD_BYTES:
            return jsonify({
                "error": "File too large. Maximum size is 50 MB."
            }), 413

        extension = file.filename.rsplit(".", 1)[1].lower()
        safe_filename = f"{uuid.uuid4().hex}.{extension}"
        temp_path = os.path.join(TEMP_DIR, safe_filename)
        os.makedirs(TEMP_DIR, exist_ok=True)

        try:
            file.save(temp_path)
            logger.info("Processing upload: %s", temp_path)

            audio, _ = librosa.load(temp_path, sr=SAMPLE_RATE)
            duration = len(audio) / SAMPLE_RATE
            logger.info("Clip duration: %.2f seconds", duration)

            label, confidence = _run_inference(audio)

            logger.info("Result: %s @ %.2f%%", label, confidence * 100)
            return jsonify({
                "result": label,
                "confidence": round(confidence * 100, 2)
            }), 200

        except ValueError as ve:
            logger.warning("Prediction rejected: %s", ve)
            return jsonify({"error": str(ve)}), 422

        except Exception:
            logger.exception("Unexpected inference failure for %s", temp_path)
            return jsonify({
                "error": "Audio processing failed. Check server logs."
            }), 500

        finally:
            if os.path.exists(temp_path):
                os.remove(temp_path)


if __name__ == "__main__":
    flask_app = create_app()
    flask_app.run(host="127.0.0.1", port=5000, debug=False)