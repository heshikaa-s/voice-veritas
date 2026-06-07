// =============================================================================
// Voice Veritas — Signup / Login Page
// =============================================================================

import { auth, db } from "./firebaseConfig";
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
} from "firebase/auth";
import { doc, setDoc } from "firebase/firestore";
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./SignupLogin.css";


const FIREBASE_ERROR_MESSAGES = {
  "auth/user-not-found":       "No account found with this email.",
  "auth/wrong-password":       "Incorrect password. Please try again.",
  "auth/email-already-in-use": "An account with this email already exists.",
  "auth/invalid-email":        "Invalid email address.",
  "auth/weak-password":        "Password must be at least 6 characters.",
  "auth/too-many-requests":    "Too many attempts. Please try again later.",
  "auth/network-request-failed": "Network error. Check your connection.",
  "auth/invalid-credential":   "Invalid email or password.",
};

const getFriendlyError = (firebaseError) => {
  const code = firebaseError.code || "";
  return (
    FIREBASE_ERROR_MESSAGES[code] ||
    "Something went wrong. Please try again."
  );
};

const SignupLogin = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const unsubscribe = auth.onAuthStateChanged((user) => {
      if (user) navigate("/dashboard", { replace: true });
    });
    return () => unsubscribe();
  }, [navigate]);

  const validateEmail = (val) => /\S+@\S+\.\S+/.test(val);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);


    if (!isLogin && !name.trim()) {
      setError("Name is required.");
      return;
    }

    if (!validateEmail(email)) {
      setError("Invalid email format.");
      return;
    }

    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }

    if (!isLogin && password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    
    setLoading(true);

    try {
      if (isLogin) {
        await signInWithEmailAndPassword(auth, email, password);
      } else {
        const userCredential = await createUserWithEmailAndPassword(
          auth,
          email,
          password
        );
    
        await setDoc(doc(db, "users", userCredential.user.uid), {
          name: name.trim(),
          email: email,
        });
      }
      navigate("/dashboard");
    } catch (err) {
      setError(getFriendlyError(err));
    } finally {
      setLoading(false);
    }
  };

  const switchMode = () => {
    setIsLogin(!isLogin);
    setError(null);
    setPassword("");
    setConfirmPassword("");
  };

  return (
    <div className="signup-login-container">
      <button className="back-button" onClick={() => navigate("/")}>
        &#8592; Back
      </button>

      <div className="form-container">
        <div className="form-left">
          <h1>Welcome to VOICE VERITAS</h1>
        </div>

        <div className="form-right">
          <form onSubmit={handleSubmit}>
            <h2>{isLogin ? "Log In" : "Sign Up"}</h2>

            
            {error && <p className="error-message" role="alert">{error}</p>}

            
            {!isLogin && (
              <div className="form-group">
                <label>
                  <i className="fas fa-user"></i>
                  <input
                    type="text"
                    placeholder="Full Name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                  />
                </label>
              </div>
            )}

            {/* Email */}
            <div className="form-group">
              <label>
                <i className="fas fa-envelope"></i>
                <input
                  type="email"
                  placeholder="Email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </label>
            </div>

            {/* Password with visibility toggle */}
            <div className="form-group">
              <label>
                <i className="fas fa-lock"></i>
                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="Password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
                
                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </label>
            </div>

            {/* Confirm password — signup only */}
            {!isLogin && (
              <div className="form-group">
                <label>
                  <i className="fas fa-lock"></i>
                  <input
                    type={showPassword ? "text" : "password"}
                    placeholder="Confirm Password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    required
                  />
                </label>
              </div>
            )}

            <div className="links-above-submit">
              <p>
                {isLogin ? "Don't have an account? " : "Already have an account? "}
                <span className="toggle-link" onClick={switchMode}>
                  {isLogin ? "Sign Up" : "Log In"}
                </span>
              </p>
            </div>

            <button
              type="submit"
              className={`form-btn ${loading ? "loading" : ""}`}
              disabled={loading}
            >
              {loading
                ? isLogin ? "Logging in..." : "Creating account..."
                : isLogin ? "Log In" : "Sign Up"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default SignupLogin;