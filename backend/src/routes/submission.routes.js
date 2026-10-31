const express = require("express");
const router = express.Router();
const { createSubmission, getSubmissionHistory, getSubmissionById, runCode, validateSubmission } = require("../controllers/submission.controller.js");
const authMiddleware = require("../middleware/auth.middleware.js");

router.post("/", authMiddleware, validateSubmission, createSubmission);
router.post("/run", authMiddleware, validateSubmission, runCode);
router.get("/history/:problemId", authMiddleware, getSubmissionHistory);
router.get("/:submissionId", authMiddleware, getSubmissionById);
module.exports = router;
