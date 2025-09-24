import React, { useEffect, useState } from "react";
import axios from "axios";
import "./ManageResearchRequests.css"; // import CSS

const ManageResearchRequests = () => {
  const [requests, setRequests] = useState([]);
  const [selectedFiles, setSelectedFiles] = useState({});

  useEffect(() => {
    const fetchRequests = async () => {
      try {
        const res = await axios.get("/api/v1/research/all", {
          headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
          withCredentials: true,
        });
        setRequests(res.data);
      } catch (err) {
        console.error("Error fetching requests:", err);
      }
    };
    fetchRequests();
  }, []);

  const handleFileChange = (e, requestId) => {
    setSelectedFiles({ ...selectedFiles, [requestId]: e.target.files[0] });
  };

  const handleUpload = async (requestId) => {
    if (!selectedFiles[requestId]) {
      alert("Please select a file first");
      return;
    }

    const formData = new FormData();
    formData.append("requestId", requestId);
    formData.append("pdf", selectedFiles[requestId]);

    try {
      await axios.post("/api/v1/research/upload", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
        withCredentials: true,
      });

      alert("PDF uploaded successfully!");
    } catch (err) {
      console.error("Error uploading PDF:", err.response?.data || err);
      alert("Upload failed: " + (err.response?.data?.error || err.message));
    }
  };

  return (
    <div className="manage-container">
      <h2>Manage Research Requests</h2>
      <ul className="requests-list">
        {requests.map((req) => (
          <li key={req._id} className="request-item">
            <div className="request-info">
              <strong>{req.title}</strong> <span className="doi">({req.doi})</span>
              <span
                className={`status-badge ${
                  req.status === "APPROVED"
                    ? "approved"
                    : req.status === "REJECTED"
                    ? "rejected"
                    : "pending"
                }`}
              >
                {req.status}
              </span>
            </div>
            {req.status === "PENDING" && (
              <div className="upload-section">
                <input
                  type="file"
                  accept="application/pdf"
                  onChange={(e) => handleFileChange(e, req._id)}
                  className="file-input"
                />
                <button
                  className="upload-btn"
                  onClick={() => handleUpload(req._id)}
                >
                  Upload
                </button>
              </div>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
};

export default ManageResearchRequests;
