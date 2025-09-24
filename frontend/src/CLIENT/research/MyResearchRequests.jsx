import React, { useEffect, useState } from "react";
import axios from "axios";
import "./MyResearchRequests.css"; // import CSS

const MyResearchRequests = () => {
  const [requests, setRequests] = useState([]);

  useEffect(() => {
    axios.get("/api/v1/research/my-requests").then((res) => setRequests(res.data));
  }, []);

  return (
    <div className="my-requests-container">
      <h2>My Research Requests</h2>
      <table className="my-requests-table">
        <thead>
          <tr>
            <th>DOI</th>
            <th>Title</th>
            <th>Status</th>
            <th>Download</th>
          </tr>
        </thead>
        <tbody>
          {requests.map((req) => (
            <tr key={req._id}>
              <td>{req.doi}</td>
              <td>{req.title}</td>
              <td>
                <span
                  className={`status-badge ${
                    req.status === "Approved"
                      ? "approved"
                      : req.status === "Rejected"
                      ? "rejected"
                      : "pending"
                  }`}
                >
                  {req.status}
                </span>
              </td>
              <td>
                {req.pdfUrl ? (
                  <a
                    className="download-link"
                    href={`http://localhost:5000${req.pdfUrl}`}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Download
                  </a>
                ) : (
                  <span className="pending-text">Pending</span>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default MyResearchRequests;
