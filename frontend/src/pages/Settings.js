// =============================================================================
// Voice Veritas — Settings Page
//
// ISSUES FIXED:
//   1. alert() everywhere — replaced with inline success/error messages
//   2. navigate(-1) — replaced with navigate("/dashboard")
//   3. Wrong collection name "history" — changed to "history_logs"
//   4. No error handling on profile fetch — added try/catch
//   5. animateBg on container — moved to ::before in CSS
//   6. No password length validation before calling updatePassword
//   7. window.confirm for destructive actions — replaced with inline
//      confirmation UI (more professional than browser popups)
//   8. handleDeleteAccount calls handleClearHistory which shows its own
//      alert mid-deletion — refactored into clean sequential flow
// =============================================================================

import React, { useState, useEffect } from "react";
import { auth, db } from "./firebaseConfig";
import { updateProfile, signOut, deleteUser, updatePassword } from "firebase/auth";
import { collection, deleteDoc, doc, getDoc, query, where, setDoc, getDocs } from "firebase/firestore";
import { useNavigate } from "react-router-dom";
import "./Settings.css";

const Settings = () => {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [loading, setLoading] = useState(false);
  // ISSUE #1 FIX: Inline feedback states instead of alert()
  const [profileMsg, setProfileMsg] = useState(null);
  const [passwordMsg, setPasswordMsg] = useState(null);
  const [dangerMsg, setDangerMsg] = useState(null);
  // ISSUE #7 FIX: Confirmation UI state instead of window.confirm()
  const [confirmAction, setConfirmAction] = useState(null); // "clear" | "delete"
  const navigate = useNavigate();

  useEffect(() => {
    const fetchProfile = async () => {
      // ISSUE #4 FIX: try/catch on profile fetch
      try {
        const user = auth.currentUser;
        if (user) {
          setEmail(user.email);
          const docSnap = await getDoc(doc(db, "users", user.uid));
          if (docSnap.exists()) {
            setName(docSnap.data().name || "");
          }
        }
      } catch (err) {
        console.error("Error fetching profile:", err);
      }
    };
    fetchProfile();
  }, []);

  const handleSave = async () => {
    setProfileMsg(null);
    setLoading(true);
    try {
      const user = auth.currentUser;
      if (user) {
        await updateProfile(user, { displayName: name.trim() });
        await setDoc(
          doc(db, "users", user.uid),
          { name: name.trim(), email },
          { merge: true }
        );
        setProfileMsg({ type: "success", text: "Profile updated successfully." });
      }
    } catch (err) {
      setProfileMsg({ type: "error", text: "Failed to save changes. Please try again." });
    } finally {
      setLoading(false);
    }
  };

  const handleChangePassword = async () => {
    setPasswordMsg(null);
    // ISSUE #6 FIX: Validate password length before calling Firebase
    if (newPassword.length < 6) {
      setPasswordMsg({ type: "error", text: "Password must be at least 6 characters." });
      return;
    }
    try {
      const user = auth.currentUser;
      await updatePassword(user, newPassword);
      setNewPassword("");
      setPasswordMsg({ type: "success", text: "Password changed successfully." });
    } catch (err) {
      // Firebase requires recent login for password change
      if (err.code === "auth/requires-recent-login") {
        setPasswordMsg({
          type: "error",
          text: "Please log out and log back in before changing your password.",
        });
      } else {
        setPasswordMsg({ type: "error", text: "Failed to change password." });
      }
    }
  };

  // ISSUE #3 + #8 FIX: Correct collection name, no nested alert calls
  const clearHistoryDocs = async (user) => {
    const q = query(
      collection(db, "history_logs"),
      where("userId", "==", user.uid)
    );
    const snapshot = await getDocs(q);
    await Promise.all(snapshot.docs.map((d) => deleteDoc(d.ref)));
  };

  const handleClearHistory = async () => {
    setDangerMsg(null);
    setConfirmAction(null);
    try {
      const user = auth.currentUser;
      if (user) {
        await clearHistoryDocs(user);
        setDangerMsg({ type: "success", text: "All history cleared successfully." });
      }
    } catch (err) {
      setDangerMsg({ type: "error", text: "Failed to clear history." });
    }
  };

  const handleDeleteAccount = async () => {
    setDangerMsg(null);
    setConfirmAction(null);
    try {
      const user = auth.currentUser;
      if (user) {
        await clearHistoryDocs(user);
        await deleteDoc(doc(db, "users", user.uid));
        await deleteUser(user);
        navigate("/", { replace: true });
      }
    } catch (err) {
      if (err.code === "auth/requires-recent-login") {
        setDangerMsg({
          type: "error",
          text: "Please log out and log back in before deleting your account.",
        });
      } else {
        setDangerMsg({ type: "error", text: "Failed to delete account." });
      }
    }
  };

  const handleSignOut = async () => {
    await signOut(auth);
    navigate("/", { replace: true });
  };

  return (
    <div className="settings-container">
      {/* ISSUE #2 FIX: navigate("/dashboard") instead of navigate(-1) */}
      <button className="back-button" onClick={() => navigate("/dashboard")}>
        &larr; Back
      </button>

      <div className="settings-content">
        <h1 className="settings-title">Settings</h1>

        {/* ── Profile Section ── */}
        <section className="settings-section">
          <h2 className="section-heading">Profile</h2>

          <div className="form-group">
            <label>Display Name</label>
            <input
              type="text"
              placeholder="Enter your name"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label>Email Address</label>
            <input
              type="email"
              value={email}
              readOnly
              className="readonly-input"
              title="Email cannot be changed"
            />
            <span className="input-hint">Email address cannot be changed.</span>
          </div>

          {profileMsg && (
            <p className={`inline-msg ${profileMsg.type}`}>{profileMsg.text}</p>
          )}

          <button
            className="yellow-btn"
            onClick={handleSave}
            disabled={loading}
          >
            {loading ? "Saving..." : "Save Changes"}
          </button>
        </section>

        {/* ── Password Section ── */}
        <section className="settings-section">
          <h2 className="section-heading">Change Password</h2>

          <div className="form-group">
            <label>New Password</label>
            <input
              type="password"
              placeholder="Enter new password (min 6 characters)"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
            />
          </div>

          {passwordMsg && (
            <p className={`inline-msg ${passwordMsg.type}`}>{passwordMsg.text}</p>
          )}

          <button className="yellow-btn" onClick={handleChangePassword}>
            Update Password
          </button>
        </section>

        {/* ── Account Section ── */}
        <section className="settings-section">
          <h2 className="section-heading">Account</h2>

          <button className="yellow-btn" onClick={handleSignOut}>
            Sign Out
          </button>
        </section>

        {/* ── Danger Zone ── */}
        <section className="settings-section danger-section">
          <h2 className="section-heading danger-heading">Danger Zone</h2>
          <p className="danger-description">
            These actions are permanent and cannot be undone.
          </p>

          {dangerMsg && (
            <p className={`inline-msg ${dangerMsg.type}`}>{dangerMsg.text}</p>
          )}

          {/* ISSUE #7 FIX: Inline confirmation instead of window.confirm() */}
          {confirmAction === "clear" && (
            <div className="confirm-box">
              <p>This will permanently delete all your analysis history. Are you sure?</p>
              <div className="confirm-buttons">
                <button className="red-btn" onClick={handleClearHistory}>
                  Yes, Clear History
                </button>
                <button className="yellow-btn" onClick={() => setConfirmAction(null)}>
                  Cancel
                </button>
              </div>
            </div>
          )}

          {confirmAction === "delete" && (
            <div className="confirm-box">
              <p>
                This will permanently delete your account and all associated data.
                This cannot be undone. Are you absolutely sure?
              </p>
              <div className="confirm-buttons">
                <button className="red-btn" onClick={handleDeleteAccount}>
                  Yes, Delete My Account
                </button>
                <button className="yellow-btn" onClick={() => setConfirmAction(null)}>
                  Cancel
                </button>
              </div>
            </div>
          )}

          {!confirmAction && (
            <div className="danger-buttons">
              <button
                className="red-btn"
                onClick={() => setConfirmAction("clear")}
              >
                Clear All History
              </button>
              <button
                className="red-btn"
                onClick={() => setConfirmAction("delete")}
              >
                Delete Account
              </button>
            </div>
          )}
        </section>
      </div>
    </div>
  );
};

export default Settings;