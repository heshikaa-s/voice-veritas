// Voice Veritas — Upload Audio Page

import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { uploadAudioAndPredict } from "../api/api";
import "./UploadAudio.css";

const ALLOWED_TYPES = ["audio/wav", "audio/mp3", "audio/mpeg", "audio/flac", "audio/ogg", "audio/x-m4a"];
const ALLOWED_EXTENSIONS = [".wav", ".mp3", ".flac", ".ogg", ".m4a"];
const MAX_FILE_SIZE_MB = 50;
const MAX_FILE_SIZE_BYTES = MAX_FILE_SIZE_MB * 1024 * 1024;

const UploadAudio = () => {
  const [file, setFile] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const navigate = useNavigate();

  const validateFile = (selectedFile) => {
    const extension = "." + selectedFile.name.split(".").pop().toLowerCase();

    if (
      !ALLOWED_TYPES.includes(selectedFile.type) &&
      !ALLOWED_EXTENSIONS.includes(extension)
    ) {
      return `Invalid file type. Accepted formats: ${ALLOWED_EXTENSIONS.join(", ")}`;
    }

    if (selectedFile.size > MAX_FILE_SIZE_BYTES) {
      return `File too large. Maximum size is ${MAX_FILE_SIZE_MB}MB.`;
    }

    return null;
  };

  const handleFileSelect = (selectedFile) => {
    if (!selectedFile) return;

    const validationError = validateFile(selectedFile);
    if (validationError) {
      setError(validationError);
      setFile(null);
      return;
    }

    setError(null);
    setFile(selectedFile);
  };

  const handleFileInput = (event) => {
    handleFileSelect(event.target.files[0]);
  };

  const handleDragOver = (event) => {
    event.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (event) => {
    event.preventDefault();
    setIsDragging(false);
    handleFileSelect(event.dataTransfer.files[0]);
  };

  const handleSubmit = async () => {
    if (!file) {
      setError("Please select an audio file first.");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const data = await uploadAudioAndPredict(file);

      navigate("/results", {
        state: {
          fileName: file.name,
          result: data.result,
          confidence: data.confidence,
        },
      });
    } catch (err) {
      setError(err.message || "Error processing file. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="upload-audio-container">
      <button className="back-button" onClick={() => navigate("/dashboard")}>
        Back
      </button>

      <h1 className="upload-audio-title">Upload Audio</h1>
      <p className="upload-instructions">
        Drag and drop your audio file here, or click "Browse Files" to upload.
        <br />
        <span className="upload-hint">
          Supported formats: WAV, MP3, FLAC, OGG, M4A (max {MAX_FILE_SIZE_MB}MB)
        </span>
      </p>

      <div
        className={`upload-dropzone ${isDragging ? "dragging" : ""} ${file ? "has-file" : ""}`}
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
      >
        {file ? (
          <div className="file-info">
            <p className="file-name">✓ {file.name}</p>
            <p className="file-size">
              {(file.size / (1024 * 1024)).toFixed(2)} MB
            </p>
          </div>
        ) : (
          <p className="dropzone-hint">
            {isDragging ? "Drop it here!" : "Drag and drop your audio file here"}
          </p>
        )}
      </div>

     
      {error && (
        <p className="upload-error" role="alert">
          {error}
        </p>
      )}

      <input
        type="file"
        id="file-input"
        accept={ALLOWED_EXTENSIONS.join(",")}
        onChange={handleFileInput}
        hidden
      />
      <label htmlFor="file-input" className="browse-files-button">
        Browse Files
      </label>

      
      <button
        className={`submit-button ${loading ? "disabled" : ""}`}
        onClick={handleSubmit}
        disabled={loading}
      >
        {loading ? "Processing..." : "Predict"}
      </button>
    </div>
  );
};

export default UploadAudio;