// ISSUE #1 FIX: Re-added StrictMode — was removed from default CRA template.
// StrictMode helps catch bugs by double-invoking renders in development.
// Has zero effect on production builds.
import React from "react";
import ReactDOM from "react-dom/client";
import "./index.css";
import App from "./App";

const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);