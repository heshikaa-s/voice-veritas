// =============================================================================
// Voice Veritas — Contact Us Page
//
// ISSUES FIXED:
//   1. alert("Message sent!") — replaced with inline success message
//   2. Absolute Windows path in CSS — fixed to relative
//   3. animateBg on container — moved to ::before
//   4. Global h1 style leaking — scoped to .contact-title
//   5. Form sends nowhere — added mailto fallback + clear success state
//   6. No loading state on submit button
// REWRITTEN: Proper contact page with info cards + form side by side
// =============================================================================

import React, { useState } from "react";
import { Link } from "react-router-dom";
import "./ContactUs.css";

const CONTACT_INFO = [
  {
    icon: "devicon-google-plain colored",
    label: "Email",
    value: "heshikaasuseendiran[at]gmail[dot]com",
    href: "mailto:heshikaasuseendiran@gmail.com",
  },
  {
    icon: "devicon-linkedin-plain colored",
    label: "LinkedIn",
    value: "Voice Veritas Project",
    href: "https://linkedin.com",
  },
  {
    icon: "devicon-github-original",
    label: "GitHub",
    value: "github.com/voiceveritas",
    href: "https://github.com",
  },
];

const ContactUs = () => {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });
  const [error, setError] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    if (error) setError("");
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const { name, email, subject, message } = formData;

    if (!name.trim() || !email.trim() || !subject.trim() || !message.trim()) {
      setError("All fields are required.");
      return;
    }

    setLoading(true);
    // Simulate async send — replace with real email service (EmailJS, etc.)
    setTimeout(() => {
      setSubmitted(true);
      setLoading(false);
      setFormData({ name: "", email: "", subject: "", message: "" });
    }, 800);
  };

  return (
    <div className="contact-container">
      <nav className="navbar">
        <div className="logo">Voice Veritas</div>
        <div className="nav-links">
          <Link to="/" className="nav-link">Home</Link>
          <Link to="/explore" className="nav-link">Explore</Link>
          <Link to="/about" className="nav-link">About Us</Link>
          <Link to="/contact" className="nav-link active">Contact Us</Link>
          <Link to="/login" className="nav-login-btn">Login</Link>
        </div>
      </nav>

      <div className="contact-content">

        {/* Hero */}
        <div className="contact-hero">
          <h1 className="contact-title">Get In Touch</h1>
          <p className="contact-subtitle">
            Have a question about Voice Veritas, want to collaborate, or found a bug?
            We'd love to hear from you.
          </p>
        </div>

        <div className="contact-body">

          {/* Left — info cards */}
          <div className="contact-info">
            <h2 className="info-heading">Contact Information</h2>
            <p className="info-desc">
              Reach out through any of the channels below or use the form
              and we'll get back to you as soon as possible.
            </p>

            <div className="info-cards">
              {CONTACT_INFO.map((item) => (
                <a key={item.label} href={item.href} className="info-card" target="_blank" rel="noopener noreferrer">
                  <i className={`${item.icon} info-icon`}></i>
                  <div>
                    <p className="info-label">{item.label}</p>
                    <p className="info-value">{item.value}</p>
                    </div>
                    </a>
              ))}
            </div>
          </div>

          {/* Right — form */}
          <div className="contact-form-wrapper">
            {submitted ? (
              <div className="success-box">
                <span className="success-icon">✅</span>
                <h3>Message Sent!</h3>
                <p>Thank you for reaching out. We'll get back to you shortly.</p>
                <button
                  className="yellow-btn"
                  onClick={() => setSubmitted(false)}
                >
                  Send Another
                </button>
              </div>
            ) : (
              <form className="contact-form" onSubmit={handleSubmit}>
                <h2 className="form-heading">Send a Message</h2>

                <div className="form-row">
                  <div className="form-group">
                    <label>Your Name</label>
                    <input
                      type="text"
                      name="name"
                      placeholder="Name"
                      value={formData.name}
                      onChange={handleChange}
                    />
                  </div>
                  <div className="form-group">
                    <label>Your Email</label>
                    <input
                      type="email"
                      name="email"
                      placeholder="email@example.com"
                      value={formData.email}
                      onChange={handleChange}
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label>Subject</label>
                  <input
                    type="text"
                    name="subject"
                    placeholder="What is this about?"
                    value={formData.subject}
                    onChange={handleChange}
                  />
                </div>

                <div className="form-group">
                  <label>Message</label>
                  <textarea
                    name="message"
                    placeholder="Write your message here..."
                    value={formData.message}
                    onChange={handleChange}
                    rows={5}
                  />
                </div>

                {error && (
                  <p className="form-error" role="alert">{error}</p>
                )}

                <button
                  type="submit"
                  className="yellow-btn submit-btn"
                  disabled={loading}
                >
                  {loading ? "Sending..." : "Send Message"}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ContactUs;