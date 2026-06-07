# Voice Veritas 🎙️
### Fake Voice Detection Using Deep Learning

> An AI-powered platform that detects whether a voice recording is **Real** (human) or **Fake** (AI-generated / deepfake), built with a hybrid CNN-LSTM deep learning model, Flask, and React.

![Python](https://img.shields.io/badge/Python-3.10+-blue?style=flat-square&logo=python)
![TensorFlow](https://img.shields.io/badge/TensorFlow-2.15-orange?style=flat-square&logo=tensorflow)
![React](https://img.shields.io/badge/React-18-61DAFB?style=flat-square&logo=react)
![Firebase](https://img.shields.io/badge/Firebase-Auth%20%26%20Firestore-FFCA28?style=flat-square&logo=firebase)
![Flask](https://img.shields.io/badge/Flask-3.0-black?style=flat-square&logo=flask)
![License](https://img.shields.io/badge/License-MIT-green?style=flat-square)

---

## What is Voice Veritas?

As AI-generated voices become indistinguishable from real human speech, the risk of audio fraud, identity impersonation, and deepfake misinformation grows rapidly. Voice Veritas, the web application addresses this by providing a fast, accessible tool for verifying the authenticity of any voice recording.

Upload an audio file and receive a **Real / Fake verdict with a confidence score** in seconds. Every analysis is saved to your personal history and can be exported as a PDF report.

---

## Problem Statement

Synthetic voice generation, driven by advances in GANs and neural vocoders, has enabled malicious actors to:
- Impersonate individuals in financial transactions and social engineering attacks
- Fabricate political speeches and media interviews
- Compromise voice-based authentication systems
- Manipulate audio evidence in legal investigations

Traditional signal processing methods and rule-based systems are insufficient against modern deepfake techniques. Voice Veritas responds with a deep learning solution that detects subtle spectral and temporal anomalies imperceptible to the human ear.

---

## How It Works

```
Audio File (WAV / MP3 / FLAC / OGG / M4A)
        │
        ▼
Load & Normalize Audio  (librosa, 22050 Hz)
        │
        ▼
Sliding Window Segmentation  (5s windows, 1s hop)
        │
        ▼
Mel Spectrogram Extraction  (128 mels)
        │
        ▼
  ┌─────────────────────────┐
  │   CNN Layers            │  ← Extract spatial frequency patterns
  │   (Conv2D + Pooling)    │     (pitch, harmonics, artifacts)
  └────────────┬────────────┘
               │
  ┌────────────▼────────────┐
  │   BiLSTM Layers         │  ← Capture temporal speech dynamics
  │   (Bidirectional LSTM)  │     (unnatural pauses, rhythm breaks)
  └────────────┬────────────┘
               │
        Average Window Predictions
               │
               ▼
      Real / Fake + Confidence Score
```

**Why CNN + LSTM?**
- CNN alone captures spatial patterns but misses temporal context
- LSTM alone handles sequences but cannot detect localized spectral anomalies
- The hybrid model captures both — outperforming each individually

---

## Features

- **Real-time detection** — results in under 15 seconds
- **Multiple formats** — WAV, MP3, FLAC, OGG, M4A up to 50MB
- **Confidence score** — model certainty shown on every result
- **Analysis history** — all scans saved, searchable, filterable by result
- **PDF reports** — download formatted results for documentation
- **Secure accounts** — Firebase Authentication with protected routes
- **Noise robust** — trained with augmentation (background noise, pitch shift, time stretch)

---

## Tech Stack

| Layer | Technology |
|---|---|
| ML Model | TensorFlow / Keras (CNN-BiLSTM) |
| Audio Processing | Librosa, SoundFile, NumPy |
| Backend API | Python, Flask, Flask-CORS |
| Frontend | React 18, React Router v6 |
| Authentication | Firebase Auth |
| Database | Firebase Firestore |
| PDF Export | jsPDF |

---

## Project Structure

```
VoiceVeritas/
├── .gitignore
├── README.md
├── backend/
│   ├── app.py                   # Flask API — /predict, /health endpoints
│   ├── train_model.py           # CNN-BiLSTM training pipeline
│   ├── requirements.txt         # API dependencies (pinned versions)
│   ├── requirements-train.txt   # Training dependencies (matplotlib, seaborn)
│   ├── requirements-deploy.txt  # Deployment dependencies (gunicorn)
│   └── model/
│       ├── label_encoder.pkl    # ✅ Included in repo (268 bytes)
│       └── cnn_lstm_audio_classifier.h5  # ⬇️ Download from Google Drive (171MB)
└── frontend/
    ├── public/
    │   └── index.html
    └── src/
        ├── api/
        │   └── index.js         # All Flask API calls
        ├── assets/              # Background GIFs
        ├── pages/               # All page components + CSS
        ├── App.js               # Router + protected routes
        └── index.js             # React entry point
```

---

## Setup & Installation

### Prerequisites

- Python 3.10+
- Node.js 18+
- Firebase project with Authentication and Firestore enabled

---

### 1. Clone the repository

```bash
git clone https://github.com/heshikaa-s/voice-veritas.git
cd voice-veritas
```

---

### 2. Download the pre-trained model

The `.h5` model file is 171MB — too large for GitHub. Download it from Google Drive:

📥 **[Download cnn_lstm_audio_classifier.h5 (171MB)](https://drive.google.com/drive/folders/15p7aAIzYuslsZ5AoICAfyc5N0pPjEGTN?usp=drive_link)**

Place it at:
```
backend/model/cnn_lstm_audio_classifier.h5
```

> `label_encoder.pkl` is already included in the repository.

---

### 3. Backend setup

```bash
cd backend
pip install -r requirements.txt
```

Create `backend/.env`:
```
FIREBASE_KEY_PATH=firebaseKey.json
```

Download your Firebase service account key:
Firebase Console → Project Settings → Service Accounts → Generate new private key

Save it as `backend/firebaseKey.json`.

> ⚠️ Never commit `firebaseKey.json` — it is in `.gitignore`.

---

### 4. Run the backend

```bash
python app.py
```

Flask API starts at `http://127.0.0.1:5000`

Verify:
```bash
curl http://127.0.0.1:5000/health
```

---

### 5. Frontend setup

```bash
cd frontend
npm install
```

Create `frontend/.env`:
```
REACT_APP_API_URL=http://127.0.0.1:5000
REACT_APP_FIREBASE_API_KEY=your_api_key
REACT_APP_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
REACT_APP_FIREBASE_PROJECT_ID=your_project_id
REACT_APP_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
REACT_APP_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
REACT_APP_FIREBASE_APP_ID=your_app_id
```

Find these in: Firebase Console → Project Settings → Your apps → Web app.

> ⚠️ Never commit `.env` — it is in `.gitignore`.

---

### 6. Run the frontend

```bash
npm start
```

Open `http://localhost:3000`

---

### Optional — Retrain the model

```bash
# Organise your dataset:
# dataset/real/  ← real human voice recordings
# dataset/fake/  ← AI-generated voice recordings

pip install -r requirements-train.txt
python train_model.py
```

Training runs for up to 15 epochs with early stopping. The trained model saves to `backend/model/`.

---

## Known Limitations

| Limitation | Details |
|---|---|
| Phone recording quality | Model trained on clean/studio audio. Poor-quality phone recordings may be misclassified as Fake. |
| Short clips | Audio under 3 seconds may produce less reliable results. |
| Language | Dataset is English-dominant. Performance on other languages is untested. |
| Dataset size | Trained on 2,000 samples. A larger and more diverse dataset would improve real-world generalisation. |

Validation accuracy is 94.3%. Real-world accuracy on diverse recordings is approximately 80%, an expected gap given training data distribution.

---

## Future Enhancements

- **Real-time audio processing** — streaming inference for live calls and recordings
- **Mobile deployment** — TensorFlow Lite port for Android/iOS
- **Multilingual support** — expand dataset to cover diverse languages and accents
- **Adversarial defence** — robustness against attacks designed to fool the model
- **Attention mechanisms** — highlight which audio segments triggered the verdict
- **Cloud deployment** — Render (backend) + Vercel (frontend)

---

## Team

| Name | Role |
|---|---|
| **Heshikaa S** | ML Engineer & Backend Developer
| **Assmiya J** | Frontend Developer
| **Archana D** | Data Engineer & Researcher


Final year B.Tech (Information Technology) project — KCG College of Technology, Anna University, Chennai — April 2025

---

## Connect

**Heshikaa S** — [LinkedIn](https://www.linkedin.com/in/heshikaa-s) · [GitHub](https://github.com/heshikaa-s)
