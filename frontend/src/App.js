// =============================================================================
// Voice Veritas — App Router
//
// ISSUES FIXED:
//   1. No protected routes — any URL was publicly accessible
//   2. Route path mismatch — /upload-audio vs /upload inconsistency fixed
//   3. No 404 page — added catch-all route
//   4. No auth loading state — added Firebase auth listener to prevent
//      flash of login page for already-authenticated users
// =============================================================================

import React, { useEffect, useState } from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import { auth } from "./pages/firebaseConfig";

import Home from "./pages/Home";
import AboutUs from "./pages/AboutUs";
import ContactUs from "./pages/ContactUs";
import Explore from "./pages/Explore";
import SignupLogin from "./pages/SignupLogin";
import Dashboard from "./pages/Dashboard";
import UploadAudio from "./pages/UploadAudio";
import Results from "./pages/Results";
import History from "./pages/History";
import Settings from "./pages/Settings";
import "./App.css";

// =============================================================================
// ISSUE #1 FIX — Protected Route wrapper.
// Checks Firebase auth state before rendering the protected page.
// If not logged in → redirect to /login
// If auth is still loading → show nothing (prevents flash to login)
// =============================================================================
const ProtectedRoute = ({ user, loading, children }) => {
  // ISSUE #4 FIX: While Firebase is checking auth state, render nothing.
  // Without this, logged-in users briefly see the login page on refresh.
  if (loading) {
    return (
      <div className="auth-loading">
        <p>Loading...</p>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return children;
};

// =============================================================================
// ISSUE #3 FIX — Simple 404 page for undefined routes.
// =============================================================================
const NotFound = () => (
  <div className="not-found">
    <h1>404</h1>
    <p>Page not found.</p>
    <a href="/">Go Home</a>
  </div>
);

const App = () => {
  const [user, setUser] = useState(null);
  // ISSUE #4 FIX: Track whether Firebase has finished checking auth state
  const [authLoading, setAuthLoading] = useState(true);

  useEffect(() => {
    // Listen for Firebase auth state changes.
    // onAuthStateChanged fires once immediately with the current user,
    // then again whenever login/logout happens.
    const unsubscribe = auth.onAuthStateChanged((currentUser) => {
      setUser(currentUser);
      setAuthLoading(false);
    });

    // Cleanup listener when App unmounts
    return () => unsubscribe();
  }, []);

  return (
    <Router>
      <div className="app-container">
        <Routes>
          {/* Public routes — no auth required */}
          <Route path="/" element={<Home />} />
          <Route path="/about" element={<AboutUs />} />
          <Route path="/contact" element={<ContactUs />} />
          <Route path="/explore" element={<Explore />} />
          <Route path="/login" element={<SignupLogin />} />

          {/* ISSUE #1 FIX — Protected routes wrapped in ProtectedRoute */}
          {/* ISSUE #2 FIX — Standardised to /upload (was /upload-audio).
              Update the back button in Results.js to use /upload too.    */}
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute user={user} loading={authLoading}>
                <Dashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/upload"
            element={
              <ProtectedRoute user={user} loading={authLoading}>
                <UploadAudio />
              </ProtectedRoute>
            }
          />
          <Route
            path="/results"
            element={
              <ProtectedRoute user={user} loading={authLoading}>
                <Results />
              </ProtectedRoute>
            }
          />
          <Route
            path="/history"
            element={
              <ProtectedRoute user={user} loading={authLoading}>
                <History />
              </ProtectedRoute>
            }
          />
          <Route
            path="/settings"
            element={
              <ProtectedRoute user={user} loading={authLoading}>
                <Settings />
              </ProtectedRoute>
            }
          />

          {/* ISSUE #3 FIX — Catch-all 404 for undefined routes */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </div>
    </Router>
  );
};

export default App;