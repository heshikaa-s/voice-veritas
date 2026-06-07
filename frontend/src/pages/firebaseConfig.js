// =============================================================================
// Voice Veritas — Firebase Configuration
//
// CRITICAL ISSUE FIXED:
//   All Firebase credentials were hardcoded in plain text in this file.
//   If pushed to a public GitHub repo, bots scan for exposed keys within
//   minutes and can abuse your Firebase project (storage, auth, database).
//
//   FIX: All sensitive values moved to frontend/.env
//   The .env file is listed in .gitignore and will never be pushed to GitHub.
//
//   HOW TO SET UP — add these exact lines to frontend/.env:
//     REACT_APP_FIREBASE_API_KEY=your_key_here
//     REACT_APP_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
//     REACT_APP_FIREBASE_PROJECT_ID=your_project_id
//     REACT_APP_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
//     REACT_APP_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
//     REACT_APP_FIREBASE_APP_ID=your_app_id
//
// ALSO FIXED:
//   Validation now uses exact env variable names in error messages
//   so you know exactly which line is missing from .env
// =============================================================================

import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

// All values read from environment variables — never hardcoded
const firebaseConfig = {
  apiKey:            process.env.REACT_APP_FIREBASE_API_KEY,
  authDomain:        process.env.REACT_APP_FIREBASE_AUTH_DOMAIN,
  projectId:         process.env.REACT_APP_FIREBASE_PROJECT_ID,
  storageBucket:     process.env.REACT_APP_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.REACT_APP_FIREBASE_MESSAGING_SENDER_ID,
  appId:             process.env.REACT_APP_FIREBASE_APP_ID,
};

// =============================================================================
// Validate all required config values are present at startup.
// Each entry maps the Firebase config key to its exact .env variable name
// so the error message tells you exactly which line to add to .env.
// =============================================================================
const requiredKeys = [
  ["apiKey",            "REACT_APP_FIREBASE_API_KEY"],
  ["authDomain",        "REACT_APP_FIREBASE_AUTH_DOMAIN"],
  ["projectId",         "REACT_APP_FIREBASE_PROJECT_ID"],
  ["storageBucket",     "REACT_APP_FIREBASE_STORAGE_BUCKET"],
  ["messagingSenderId", "REACT_APP_FIREBASE_MESSAGING_SENDER_ID"],
  ["appId",             "REACT_APP_FIREBASE_APP_ID"],
];

requiredKeys.forEach(([configKey, envKey]) => {
  if (!firebaseConfig[configKey]) {
    throw new Error(
      `Missing Firebase config value: ${configKey}. ` +
      `Check your frontend/.env file and make sure ${envKey} is set. ` +
      `After editing .env, restart npm start.`
    );
  }
});

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const storage = getStorage(app);

export { auth, db, storage };