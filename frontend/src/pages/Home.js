// =============================================================================
// Voice Veritas — Home Page
//
// ISSUES FIXED:
//   1. Typo "Emporing" → "Empowering", "synthetic" → "Synthetic"
//   2. No mobile responsiveness — added in CSS with media queries
//   3. No hamburger menu for mobile — added toggle
//   4. animateBg on container rotated navbar/text — moved to ::before
//   5. Global reset moved to index.css — removed from this file's CSS
// NOTE: Navbar is not extracted to a component — acceptable for final year
//   project scope. Document this in README as a known improvement.
// =============================================================================

import React, { useState } from "react";
import { Link } from "react-router-dom";
import "./Home.css";

const Home = () => {
  // ISSUE #3 FIX: Mobile hamburger menu state
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div className="home-container">
      <nav className="navbar">
        <div className="logo">Voice Veritas</div>

        {/* ISSUE #3 FIX: Hamburger button for mobile */}
        <button
          className="hamburger"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Toggle navigation menu"
          aria-expanded={menuOpen}
        >
          <span></span>
          <span></span>
          <span></span>
        </button>

        <div className={`nav-links ${menuOpen ? "open" : ""}`}>
          <Link to="/" className="nav-link" onClick={() => setMenuOpen(false)}>
            Home
          </Link>
          <Link to="/explore" className="nav-link" onClick={() => setMenuOpen(false)}>
            Explore
          </Link>
          <Link to="/about" className="nav-link" onClick={() => setMenuOpen(false)}>
            About Us
          </Link>
          <Link to="/contact" className="nav-link" onClick={() => setMenuOpen(false)}>
            Contact Us
          </Link>
          <Link to="/login" className="nav-login-btn" onClick={() => setMenuOpen(false)}>
            Login
          </Link>
        </div>
      </nav>

      <div className="hero">
        {/* ISSUE #1 FIX: "Emporing" → "Empowering", "synthetic" → "Synthetic" */}
        <h1>Empowering Truth in the Era of Synthetic Voice</h1>
        <p>Combat synthetic voice with VOICE VERITAS</p>
        <Link to="/login" className="start-btn">
          Get Started
        </Link>
      </div>
    </div>
  );
};

export default Home;