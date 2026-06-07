// =============================================================================
// Voice Veritas — About Us Page
//
// REWRITTEN: From a basic placeholder to a proper About Us page with:
//   - Mission statement section
//   - How it works (3-step process)
//   - Tech stack with descriptions
//   - Team / contributors section
//   - Same yellow/dark/GIF CSS theme maintained
//
// ISSUES FIXED FROM ORIGINAL:
//   - Absolute Windows path in CSS background
//   - Global h1 style leaking to other pages
//   - animateBg on container rotating all text/nav colors
//   - No scrolling — content was cut off on smaller screens
//   - Navbar copy-pasted (same as Home) — kept for now, noted in comment
// =============================================================================

import React from "react";
import { Link } from "react-router-dom";
import "./AboutUs.css";

const TEAM = [
  {
    name: "Heshikaa S",
    role: "ML Engineer & Backend Developer",
    contribution: "Designed and trained the CNN-BiLSTM model, built the Flask API and audio preprocessing pipeline.",
  },
  {
    name: "Assmiya J",
    role: "Frontend Developer",
    contribution: "Built the React frontend, Firebase integration, and user authentication flow.",
  },
  {
    name: "Archana D",
    role: "Data Engineer & Researcher",
    contribution: "Curated and preprocessed the audio dataset, conducted research on deepfake voice detection.",
  },
];

const TECH_STACK = [
  {
    name: "Python",
    description: "Core backend language for model training and API development.",
    icon: "devicon-python-plain colored",
  },
  {
    name: "TensorFlow & Keras",
    description: "Deep learning framework used to build and train the CNN-BiLSTM classifier.",
    icon: "devicon-tensorflow-original colored",
  },
  {
    name: "Librosa",
    description: "Audio analysis library used to extract Mel spectrograms from voice recordings.",
    icon: "devicon-python-plain colored", // no librosa icon — Python icon is appropriate
  },
  {
    name: "Flask",
    description: "Lightweight Python web framework powering the prediction API.",
    icon: "devicon-flask-original",
  },
  {
    name: "React",
    description: "Frontend library for building the interactive user interface.",
    icon: "devicon-react-original colored",
  },
  {
    name: "Firebase",
    description: "Cloud platform handling authentication, user data, and analysis history.",
    icon: "devicon-firebase-plain colored",
  },
];

const HOW_IT_WORKS = [
  {
    step: "01",
    title: "Upload Audio",
    description:
      "Upload any voice recording in WAV, MP3, FLAC, OGG or M4A format. Voice Veritas accepts real-world recordings including phone calls, interviews, and media clips.",
  },
  {
    step: "02",
    title: "AI Analysis",
    description:
      "The audio is converted to a Mel spectrogram and analysed by our CNN-BiLSTM deep learning model. Sliding-window inference ensures accurate results even on longer recordings.",
  },
  {
    step: "03",
    title: "Verdict Delivered",
    description:
      "Receive a clear Real or Fake verdict with a confidence score. Results are saved to your history and can be exported as a PDF report.",
  },
];

const AboutUs = () => {
  return (
    <div className="about-container">
      {/* Navbar — same structure as Home.js */}
      <nav className="navbar">
        <div className="logo">Voice Veritas</div>
        <div className="nav-links">
          <Link to="/" className="nav-link">Home</Link>
          <Link to="/explore" className="nav-link">Explore</Link>
          <Link to="/about" className="nav-link active">About Us</Link>
          <Link to="/contact" className="nav-link">Contact Us</Link>
          <Link to="/login" className="nav-login-btn">Login</Link>
        </div>
      </nav>

      <div className="about-content">

        {/* ── Hero ── */}
        <section className="about-hero">
          <h1 className="about-title">About Voice Veritas</h1>
          <p className="about-subtitle">
            An AI-powered platform built to detect synthetic and deepfake voices —
            defending truth in the era of voice manipulation.
          </p>
        </section>

        {/* ── Mission ── */}
        <section className="about-section">
          <h2 className="section-title">Our Mission</h2>
          <p className="section-body">
            As AI-generated voices become indistinguishable from real human speech,
            the risk of audio fraud, misinformation, and identity impersonation grows
            rapidly. Voice Veritas was built to address this threat directly — providing
            a fast, accessible tool that anyone can use to verify the authenticity of a
            voice recording. Our goal is to make voice integrity verification as simple
            as uploading a file.
          </p>
        </section>

        {/* ── How It Works ── */}
        <section className="about-section">
          <h2 className="section-title">How It Works</h2>
          <div className="steps-grid">
            {HOW_IT_WORKS.map((item) => (
              <div className="step-card" key={item.step}>
                <span className="step-number">{item.step}</span>
                <h3 className="step-title">{item.title}</h3>
                <p className="step-desc">{item.description}</p>
              </div>
            ))}
          </div>
        </section>

        {/* ── Tech Stack ── */}
        <section className="about-section">
          <h2 className="section-title">Technology Stack</h2>
          <div className="tech-grid">
            {TECH_STACK.map((tech) => (
              <div className="tech-card" key={tech.name}>
                <i className={`${tech.icon} tech-icon`}></i>
                <h3 className="tech-name">{tech.name}</h3>
                <p className="tech-desc">{tech.description}</p>
                </div>
            ))}
          </div>
        </section>

        {/* ── Team ── */}
        <section className="about-section">
          <h2 className="section-title">The Team</h2>
          <p className="section-body">
            Voice Veritas was developed as a final year project by three undergraduate
            students passionate about AI, security, and building tools that matter.
          </p>
          <div className="team-grid">
            {TEAM.map((member) => (
              <div className="team-card" key={member.name}>
                <div className="team-avatar">
                  {member.name.charAt(0)}
                </div>
                <h3 className="team-name">{member.name}</h3>
                <p className="team-role">{member.role}</p>
                <p className="team-contribution">{member.contribution}</p>
              </div>
            ))}
          </div>
        </section>

        {/* ── CTA ── */}
        <section className="about-cta">
          <h2>Ready to verify a voice?</h2>
          <Link to="/login" className="cta-btn">Get Started</Link>
        </section>

      </div>
    </div>
  );
};

export default AboutUs;