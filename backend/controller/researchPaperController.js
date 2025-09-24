const ResearchPaperRequest = require("../models/researchPaperRequest");

// Client submits request
exports.requestResearchPaper = async (req, res) => {
  try {
    const { doi, title } = req.body;
    if (!doi || !title) {
      return res.status(400).json({ error: "DOI and Title are required" });
    }

    if (!req.userId) {
      return res.status(401).json({ error: "User not authenticated" });
    }

    const newRequest = await ResearchPaperRequest.create({
      userId: req.userId,   // ✅ use req.userId
      doi,
      title,
    });

    res.status(201).json({ message: "Request submitted", request: newRequest });
  } catch (err) {
    console.error("Error in requestResearchPaper:", err);
    res.status(500).json({ error: err.message });
  }
};

// Admin uploads PDF for a request
exports.uploadResearchPaper = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: "No file uploaded" }); // ✅ safer
    }

    const { requestId } = req.body;
    if (!requestId) {
      return res.status(400).json({ error: "Missing requestId" });
    }

    const filePath = `/uploads/research/${req.file.filename}`;

    const updated = await ResearchPaperRequest.findByIdAndUpdate(
      requestId,
      { status: "APPROVED", pdfUrl: filePath, uploadedAt: Date.now() },
      { new: true }
    );

    res.status(200).json({ message: "Paper uploaded", request: updated });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};


// Client fetches their requests
exports.getMyResearchRequests = async (req, res) => {
  try {
    const requests = await ResearchPaperRequest.find({ userId: req.userId });
    res.status(200).json(requests);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// ✅ Admin fetches all research requests
exports.getAllResearchRequests = async (req, res) => {
  try {
    const requests = await ResearchPaperRequest.find()
      .populate("userId", "username email") // include user info
      .sort({ createdAt: -1 });

    res.status(200).json(requests);
  } catch (err) {
    console.error("Error in getAllResearchRequests:", err);
    res.status(500).json({ error: err.message });
  }
};
