const express = require("express");
const router = express.Router();
const multer = require("multer");
const path = require("path");

const {
  requestResearchPaper,
  uploadResearchPaper,
  getMyResearchRequests,
  getAllResearchRequests,
} = require("../controller/researchPaperController");

const verifyToken = require("../middleware/verifyToken");
const adminAuth = require("../middleware/adminAuth");

// ✅ Setup multer storage
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, "uploads/research"),
  filename: (req, file, cb) => cb(null, Date.now() + path.extname(file.originalname)),
});

const upload = multer({ storage });

// ---------------- ROUTES ----------------

// Client requests a research paper
router.post("/request", verifyToken, requestResearchPaper);

// Client fetches their own requests
router.get("/my-requests", verifyToken, getMyResearchRequests);

// Admin fetches all requests
router.get("/all", adminAuth, getAllResearchRequests);

// Admin uploads PDF for a request
router.post("/upload", adminAuth, upload.single("pdf"), uploadResearchPaper);

module.exports = router;