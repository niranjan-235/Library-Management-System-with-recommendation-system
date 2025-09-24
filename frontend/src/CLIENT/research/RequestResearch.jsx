import React, { useState } from "react";
import axios from "axios";
import "./RequestResearch.css"; // import the CSS file

const RequestResearch = () => {
  const [doi, setDoi] = useState("");
  const [title, setTitle] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.post(
        "/api/v1/research/request",
        { doi, title },
        {
          headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
          withCredentials: true,
        }
      );

      alert("Research paper request submitted!");
      setDoi("");
      setTitle("");
    } catch (err) {
      console.error("Error submitting request:", err);
      alert("Error: " + (err.response?.data?.error || "Request failed"));
    }
  };

  return (
    <div className="request-container">
      <h2>Request a Research Paper</h2>
      <form onSubmit={handleSubmit} className="request-form">
        <input
          className="request-input"
          value={doi}
          onChange={(e) => setDoi(e.target.value)}
          placeholder="Enter DOI"
          required
        />
        <input
          className="request-input"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Enter Paper Title"
          required
        />
        <button type="submit" className="request-btn">
          Submit Request
        </button>
      </form>
    </div>
  );
};

export default RequestResearch;
