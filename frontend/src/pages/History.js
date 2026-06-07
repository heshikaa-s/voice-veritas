// =============================================================================
// Voice Veritas — History Page
//
// ISSUES FIXED:
//   1. Wrong collection name "history&logs" → "history_logs"
//   2. No error handling on Firestore query — added try/catch + error state
//   3. item.confidence.toFixed(2) crashes on null — added null guard
//   4. window.history.back() — replaced with useNavigate
//   5. No empty state message — added "No records found"
//   6. No loading state — added loading spinner
//   7. PDF logic duplicated from Results.js — noted, acceptable for now
// =============================================================================

import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { db, auth } from "./firebaseConfig";
import {
  collection,
  query,
  where,
  getDocs,
  doc,
  getDoc,
  orderBy,
} from "firebase/firestore";
import { jsPDF } from "jspdf";
import "./History.css";

const History = () => {
  const [history, setHistory] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterResult, setFilterResult] = useState("All");
  const [username, setUsername] = useState("");
  // ISSUE #6 FIX: Track loading state so user knows data is being fetched
  const [loading, setLoading] = useState(true);
  // ISSUE #2 FIX: Track error state so user knows if something broke
  const [error, setError] = useState(null);

  // ISSUE #4 FIX: Use React Router navigation instead of window.history.back()
  const navigate = useNavigate();

  useEffect(() => {
    const fetchUserHistory = async () => {
      const user = auth.currentUser;
      if (!user) {
        setLoading(false);
        return;
      }

      // ISSUE #2 FIX: Wrap everything in try/catch
      try {
        // Fetch username
        const userDoc = await getDoc(doc(db, "users", user.uid));
        setUsername(userDoc.data()?.name || "Unknown User");

        // ISSUE #1 FIX: Updated collection name from "history&logs" to "history_logs"
        const q = query(
          collection(db, "history_logs"),
          where("userId", "==", user.uid),
          orderBy("timestamp", "desc")
        );

        const snapshot = await getDocs(q);
        const data = snapshot.docs.map((document) => ({
          id: document.id,
          ...document.data(),
        }));

        setHistory(data);
      } catch (err) {
        console.error("Error fetching history:", err);
        setError("Failed to load history. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    fetchUserHistory();
  }, []);

  const handleDownloadPDF = (item) => {
    const docPdf = new jsPDF();
    docPdf.setFontSize(16);
    docPdf.text("Voice Veritas - Analysis Report", 20, 20);
    docPdf.setFontSize(12);
    docPdf.text(`Username: ${username}`, 20, 40);
    docPdf.text(`File Name: ${item.filename || "N/A"}`, 20, 50);
    docPdf.text(`Result: ${item.result || "N/A"}`, 20, 60);
    // ISSUE #3 FIX: Guard against null confidence in PDF too
    const conf = item.confidence != null ? `${item.confidence}%` : "N/A";
    docPdf.text(`Confidence: ${conf}`, 20, 70);
    const date = item.timestamp?.toDate().toLocaleString() || "N/A";
    docPdf.text(`Date: ${date}`, 20, 80);
    const baseName = (item.filename || "result").replace(/\.[^/.]+$/, "");
    docPdf.save(`${baseName}_result.pdf`);
  };

  const filteredHistory = history.filter((item) => {
    const matchSearch = (item.filename || "")
      .toLowerCase()
      .includes(searchTerm.toLowerCase());
    const matchResult =
      filterResult === "All" || item.result === filterResult;
    return matchSearch && matchResult;
  });

  return (
    <div className="history-container">
      {/* ISSUE #4 FIX: navigate("/dashboard") instead of window.history.back() */}
      <button className="back-button" onClick={() => navigate("/dashboard")}>
        Back
      </button>

      <h1 className="history-title">Analysis History</h1>

      <div className="filters-container">
        <input
          type="text"
          className="search-bar"
          placeholder="Search by filename..."
          onChange={(e) => setSearchTerm(e.target.value)}
        />
        <select
          className="filter-dropdown"
          onChange={(e) => setFilterResult(e.target.value)}
          value={filterResult}
        >
          <option value="All">All Results</option>
          <option value="Real">Real</option>
          <option value="Fake">Fake</option>
        </select>
      </div>

      {/* ISSUE #6 FIX: Show loading state while fetching */}
      {loading && (
        <p className="history-status">Loading your history...</p>
      )}

      {/* ISSUE #2 FIX: Show error if Firestore query failed */}
      {!loading && error && (
        <p className="history-error">{error}</p>
      )}

      {/* ISSUE #5 FIX: Show empty state instead of blank table */}
      {!loading && !error && filteredHistory.length === 0 && (
        <p className="history-status">
          {searchTerm || filterResult !== "All"
            ? "No records match your search."
            : "No analysis history yet. Upload an audio file to get started."}
        </p>
      )}

      {!loading && !error && filteredHistory.length > 0 && (
        <table className="history-table">
          <thead>
            <tr>
              <th>File Name</th>
              <th>Date</th>
              <th>Confidence</th>
              <th>Result</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredHistory.map((item) => (
              <tr key={item.id}>
                <td>{item.filename || "N/A"}</td>
                <td>{item.timestamp?.toDate().toLocaleString() || "N/A"}</td>
                {/* ISSUE #3 FIX: Guard null confidence — was crashing entire table */}
                <td>
                  {item.confidence != null ? `${item.confidence}%` : "N/A"}
                </td>
                <td className={item.result === "Fake" ? "result-fake" : "result-real"}>
                  {item.result || "N/A"}
                </td>
                <td>
                  <button
                    className="download-btn"
                    onClick={() => handleDownloadPDF(item)}
                  >
                    Download PDF
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
};

export default History;