// =============================================================================
// Voice Veritas — Dashboard Page
//
// ISSUES FIXED:
//   1. <a href="#"> used for navigation — caused 4 ESLint warnings
//      Replaced with React Router <Link> components
//   2. Results in sidebar — /results needs prediction state, not standalone
//      Removed from sidebar, replaced with meaningful quick-action cards
//   3. No logout button — added with Firebase signOut
//   4. No error handling on Firestore fetch — added try/catch
//   5. Placeholder overview text — replaced with quick stats from Firestore
//   6. animateBg on container — moved to ::before in CSS
// =============================================================================

import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { auth, db } from "./firebaseConfig";
import { doc, getDoc, collection, query, where, getCountFromServer } from "firebase/firestore";
import { signOut } from "firebase/auth";
import "./Dashboard.css";

const Dashboard = () => {
  const [userName, setUserName] = useState("");
  const [totalScans, setTotalScans] = useState(null);
  const [fakeCount, setFakeCount] = useState(null);
  const [realCount, setRealCount] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchDashboardData = async () => {
      const user = auth.currentUser;
      if (!user) return;

      // ISSUE #4 FIX: Wrap in try/catch
      try {
        // Fetch username
        const userDoc = await getDoc(doc(db, "users", user.uid));
        if (userDoc.exists()) {
          setUserName(userDoc.data().name || "User");
        }

        // ISSUE #5 FIX: Fetch real stats instead of placeholder text
        // Count total scans for this user
        const baseQuery = (result) =>
          query(
            collection(db, "history_logs"),
            where("userId", "==", user.uid),
            where("result", "==", result)
          );

        const [totalSnap, fakeSnap, realSnap] = await Promise.all([
          getCountFromServer(
            query(collection(db, "history_logs"), where("userId", "==", user.uid))
          ),
          getCountFromServer(baseQuery("Fake")),
          getCountFromServer(baseQuery("Real")),
        ]);

        setTotalScans(totalSnap.data().count);
        setFakeCount(fakeSnap.data().count);
        setRealCount(realSnap.data().count);

      } catch (err) {
        console.error("Error loading dashboard data:", err);
      }
    };

    fetchDashboardData();
  }, []);

  // ISSUE #3 FIX: Logout handler
  const handleLogout = async () => {
    try {
      await signOut(auth);
      navigate("/login", { replace: true });
    } catch (err) {
      console.error("Logout failed:", err);
    }
  };

  return (
    <div className="dashboard-container">
      <div className="sidebar">
        <h2 className="sidebar-title">VOICE VERITAS</h2>

        {/* ISSUE #1 FIX: Use <Link> instead of <a href="#"> with onClick
            This fixes all 4 ESLint accessibility warnings              */}
        <ul className="sidebar-nav">
          <li>
            <Link to="/upload" className="sidebar-link">
              <i className="fas fa-upload"></i> Upload Audio
            </Link>
          </li>
          <li>
            <Link to="/history" className="sidebar-link">
              <i className="fas fa-history"></i> History
            </Link>
          </li>
          <li>
            <Link to="/settings" className="sidebar-link">
              <i className="fas fa-cogs"></i> Settings
            </Link>
          </li>
        </ul>

        {/* ISSUE #3 FIX: Logout button */}
        <button className="logout-btn" onClick={handleLogout}>
          <i className="fas fa-sign-out-alt"></i> Log Out
        </button>
      </div>

      <div className="content">
        <div className="welcome-message">
          <h1>Welcome, {userName || "User"}</h1>
          <p>Ready to uncover the truth in every voice?</p>
        </div>

        {/* ISSUE #2 + #5 FIX: Real stats instead of placeholder text
            Results removed from sidebar — it is not a standalone page */}
        <div className="overview">
          <h2>Your Activity</h2>
          <div className="stats-grid">
            <div className="stat-card">
              <span className="stat-number">
                {totalScans !== null ? totalScans : "—"}
              </span>
              <span className="stat-label">Total Scans</span>
            </div>
            <div className="stat-card real">
              <span className="stat-number">
                {realCount !== null ? realCount : "—"}
              </span>
              <span className="stat-label">Real Detected</span>
            </div>
            <div className="stat-card fake">
              <span className="stat-number">
                {fakeCount !== null ? fakeCount : "—"}
              </span>
              <span className="stat-label">Fake Detected</span>
            </div>
          </div>

          <Link to="/upload" className="upload-cta">
            <i className="fas fa-upload"></i> Upload New Audio
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;