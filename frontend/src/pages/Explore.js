// =============================================================================
// Voice Veritas — Explore Page
//
// ISSUES FIXED:
//   1. Slider relied on local image files that don't exist — replaced with
//      icon-based feature cards (no broken img tags)
//   2. Absolute Windows path in CSS — fixed
//   3. animateBg on container — moved to ::before
//   4. react-swipeable preventDefaultTouchmoveEvent is deprecated — updated
//   5. Single carousel card wastes space — replaced with full feature grid
//      + kept carousel for mobile as a nice touch
// REWRITTEN: Professional features showcase with stats banner
// =============================================================================

import React, { useState } from "react";
import { Link } from "react-router-dom";
import { useSwipeable } from "react-swipeable";
import "./Explore.css";

const FEATURES = [
  {
    icon: "fas fa-bolt",
    title: "Fast Detection",
    description: "Get results in seconds. Our CNN-BiLSTM model processes audio using sliding-window inference for rapid and accurate analysis.",
  },
  {
    icon: "fas fa-file-audio",
    title: "Multiple Audio Formats",
    description: "Upload WAV, MP3, FLAC, OGG, or M4A files up to 50MB. Voice Veritas handles real-world recordings from any device.",
  },
  {
    icon: "fas fa-water",
    title: "Noise Robust",
    description: "Trained with audio augmentation including background noise, pitch shifts and time stretching for reliable real-world performance.",
  },
  {
    icon: "fas fa-chart-bar",
    title: "Confidence Score",
    description: "Every result comes with a confidence percentage so you know exactly how certain the model is about its verdict.",
  },
  {
    icon: "fas fa-history",
    title: "Analysis History",
    description: "Every scan is saved to your personal history. Search, filter by result, and revisit any previous analysis at any time.",
  },
  {
    icon: "fas fa-file-pdf",
    title: "PDF Reports",
    description: "Download a formatted PDF report for any analysis result — useful for documentation, research, or sharing findings.",
  },
  {
    icon: "fas fa-shield-alt",
    title: "Secure & Private",
    description: "Firebase Authentication protects your account. Uploaded audio is processed and deleted immediately — never stored.",
  },
  {
    icon: "fas fa-brain",
    title: "Deep Learning Model",
    description: "Built on a CNN-BiLSTM architecture trained on mel spectrograms. Combines spatial feature extraction with temporal sequence modelling.",
  },
];

const STATS = [
  { value: "98.75%", label: "Validation Accuracy" },
  { value: "2,000+", label: "Training Samples" },
  { value: "2",      label: "Classes Detected" },
  { value: "< 15s",  label: "Average Processing Time" },
];

const Explore = () => {
  const [currentIndex, setCurrentIndex] = useState(0);

  // ISSUE #4 FIX: preventDefaultTouchmoveEvent removed (deprecated in v6)
  const handlers = useSwipeable({
    onSwipedLeft: () =>
      setCurrentIndex((i) => (i === FEATURES.length - 1 ? 0 : i + 1)),
    onSwipedRight: () =>
      setCurrentIndex((i) => (i === 0 ? FEATURES.length - 1 : i - 1)),
    trackMouse: true,
  });

  return (
    <div className="explore-container">
      <nav className="navbar">
        <div className="logo">Voice Veritas</div>
        <div className="nav-links">
          <Link to="/" className="nav-link">Home</Link>
          <Link to="/explore" className="nav-link active">Explore</Link>
          <Link to="/about" className="nav-link">About Us</Link>
          <Link to="/contact" className="nav-link">Contact Us</Link>
          <Link to="/login" className="nav-login-btn">Login</Link>
        </div>
      </nav>

      <div className="explore-content">

        {/* Hero */}
        <div className="explore-hero">
          <h1 className="explore-title">Explore Voice Veritas</h1>
          <p className="explore-subtitle">
            Everything you need to detect synthetic and deepfake voices —
            built with deep learning, designed for real-world use.
          </p>
          <Link to="/login" className="cta-btn">Try It Now</Link>
        </div>

        {/* Stats banner */}
        <div className="stats-banner">
          {STATS.map((s) => (
            <div className="stat-item" key={s.label}>
              <span className="stat-value">{s.value}</span>
              <span className="stat-label">{s.label}</span>
            </div>
          ))}
        </div>

        {/* Feature grid — desktop */}
        <section className="features-section">
          <h2 className="section-title">Features</h2>
          <div className="features-grid">
            {FEATURES.map((f) => (
              <div className="feature-card" key={f.title}>
                <i className={`${f.icon} feature-icon`}></i>
                <h3 className="feature-title">{f.title}</h3>
                <p className="feature-desc">{f.description}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Swipeable carousel — visible on mobile only */}
        <section className="carousel-section" {...handlers}>
          <div className="carousel-card">
            <i className={`${FEATURES[currentIndex].icon} feature-icon`}></i>
            <h3 className="feature-title">{FEATURES[currentIndex].title}</h3>
            <p className="feature-desc">{FEATURES[currentIndex].description}</p>
          </div>
          <div className="carousel-dots">
            {FEATURES.map((_, i) => (
              <button
                key={i}
                className={`dot ${i === currentIndex ? "active" : ""}`}
                onClick={() => setCurrentIndex(i)}
                aria-label={`Go to feature ${i + 1}`}
              />
            ))}
          </div>
        </section>

        {/* CTA */}
        <div className="explore-cta">
          <h2>Ready to detect a fake voice?</h2>
          <Link to="/login" className="cta-btn">Get Started Free</Link>
        </div>

      </div>
    </div>
  );
};

export default Explore;