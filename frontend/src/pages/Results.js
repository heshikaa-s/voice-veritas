// =============================================================================
// Voice Veritas — Results Page
//
// ISSUES FIXED:
//   1. No guard for direct navigation to /results — now redirects immediately
//   2. Saving undefined values to Firestore — now validated before saving
//   3. Collection named "history&logs" — renamed to "history_logs"
//   4. useEffect saved duplicate records on re-render — fixed with empty deps
//   5. resultRef created but never used — removed (dead code)
//   6. confidence.toFixed(2) fails on 0 — use != null check
//   7. setTimeout not cleaned up on unmount — now uses useEffect cleanup
//   8. animateBg hue-rotate on container — moved to ::before pseudo-element
//   9. N/A verdict shows red (fake) styling — added neutral state
//  10. No feedback when user is not logged in — added "Guest" fallback
// =============================================================================

import React, { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { auth, db } from "./firebaseConfig";
import { doc, getDoc, collection, addDoc, serverTimestamp } from "firebase/firestore";
import { jsPDF } from "jspdf";
import "./Results.css";

const Results = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [username, setUsername] = useState("Loading...");
  const [showPopup, setShowPopup] = useState(false);
  const [saveError, setSaveError] = useState(null);

  const { fileName, result, confidence } = location.state || {};

  // ISSUE #1 FIX: Redirect immediately if no prediction data.
  // Handles direct URL access and page refresh.
  useEffect(() => {
    if (!result) {
      navigate("/upload", { replace: true });
    }
  }, [result, navigate]);

  // ISSUE #6 FIX: Use != null so confidence=0 is treated as valid
  const displayFileName = fileName || "N/A";
  const displayResult = result || "N/A";
  const displayConfidence = confidence != null ? `${confidence}%` : "N/A";
  const isPredictionMade = Boolean(result);

  // ISSUE #4 FIX: Empty [] — runs once on mount only, no duplicate saves
  // ISSUE #7 FIX: Cleanup function cancels popup timer on unmount
  useEffect(() => {
    if (!isPredictionMade) return;

    let popupTimer;

    const fetchUserAndSave = async () => {
      try {
        const user = auth.currentUser;

        // ISSUE #10 FIX: Handle unauthenticated state gracefully
        if (!user) {
          setUsername("Guest");
          return;
        }

        const userDoc = await getDoc(doc(db, "users", user.uid));
        if (userDoc.exists()) {
          const userData = userDoc.data();
          setUsername(userData?.name || "Unknown User");
        }

        // ISSUE #2 FIX: Validate before saving — undefined crashes Firestore
        // ISSUE #3 FIX: Renamed "history&logs" to "history_logs"
        if (fileName && result && confidence != null) {
          await addDoc(collection(db, "history_logs"), {
            userId: user.uid,
            filename: fileName,
            result: result,
            confidence: confidence,
            timestamp: serverTimestamp(),
          });

          setShowPopup(true);
          // ISSUE #7 FIX: Store timer so cleanup can cancel it
          popupTimer = setTimeout(() => setShowPopup(false), 3000);
        }

      } catch (error) {
        console.error("Error saving to history:", error);
        setSaveError("Could not save result to history.");
      }
    };

    fetchUserAndSave();

    // ISSUE #7 FIX: Cancel timer if user navigates away before 3s
    return () => {
      if (popupTimer) clearTimeout(popupTimer);
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const handleDownloadPDF = () => {
    const docPdf = new jsPDF();
    docPdf.setFontSize(16);
    docPdf.text("Voice Veritas - Analysis Result", 20, 20);
    docPdf.setFontSize(12);
    docPdf.text(`Username: ${username}`, 20, 40);
    docPdf.text(`Uploaded File: ${displayFileName}`, 20, 50);
    docPdf.text(`Result: ${displayResult}`, 20, 60);
    docPdf.text(`Confidence Score: ${displayConfidence}`, 20, 70);
    docPdf.save("voice_veritas_result.pdf");
  };

  // ISSUE #5 FIX: Removed resultRef — was attached to div but never used

  return (
    <div className="results-container">
      <button className="back-button" onClick={() => navigate("/dashboard")}>
        Back
      </button>

      <div className="results-header">
        <h1>Analysis Results</h1>
        <p>Discover the truth behind the voice analysis.</p>
      </div>

      {showPopup && (
        <div className="popup-success" role="status">
          Result successfully stored in history!
        </div>
      )}

      {saveError && (
        <div className="popup-error" role="alert">
          {saveError}
        </div>
      )}

      <div className="details-section">
        <h2>Details</h2>
        <ul>
          <li><strong>Username:</strong> {username}</li>
          <li><strong>Uploaded Audio:</strong> {displayFileName}</li>
          <li><strong>Result:</strong> {displayResult}</li>
          <li><strong>Confidence Score:</strong> {displayConfidence}</li>
        </ul>
        <button
          className="pdf-button"
          disabled={!isPredictionMade}
          onClick={handleDownloadPDF}
        >
          Download Result as PDF
        </button>
      </div>

      {/* ISSUE #9 FIX: Added "neutral" class — original showed red for N/A */}
      <div className="verdict-card">
        <h2 className="verdict-title">Voice Verdict</h2>
        <div
          className={`verdict-status ${
            !isPredictionMade
              ? "neutral"
              : result === "Real"
              ? "real"
              : "fake"
          }`}
        >
          {isPredictionMade ? result : "N/A"}
        </div>
      </div>
    </div>
  );
};

export default Results;