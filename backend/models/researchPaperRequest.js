const mongoose = require("mongoose");

const researchPaperRequestSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "UserDetails",   // ✅ must match the model name in signUpModel.js
    required: true,
  },
  doi: String,
  title: String,
  status: { type: String, default: "PENDING" },
  pdfUrl: String,
  uploadedAt: Date,
}, { timestamps: true });

module.exports = mongoose.model("ResearchPaperRequest", researchPaperRequestSchema);
