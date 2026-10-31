const { isObjectIdOrHexString } = require("mongoose");
const Problem = require("../models/problem.model.js");
const Submission = require("../models/submission.model.js");
const submissionQueue = require("../queues/submission.queue");
const { evaluateRunCode, judgeLanguages } = require("../services/evaluationService");

const validateSubmission = async (req, res, next) => {
  const { problemId, code, language } = req.body || {};
  if (!isObjectIdOrHexString(problemId) || typeof code !== "string" || !code.trim() || !judgeLanguages.has(language)) {
    return res.status(400).json({ message: "Provide a valid problem ID, code, and supported language" });
  }

  try {
    if (!await Problem.exists({ _id: problemId })) {
      return res.status(404).json({ message: "Problem not found" });
    }
    next();
  } catch (error) {
    console.error("Submission Validation Error:", error);
    res.status(500).json({ message: "Could not validate submission" });
  }
};

const createSubmission = async (req, res) => {
  try {
    const { problemId, code, language } = req.body;

    const submission = await Submission.create({
      userId: req.user._id,
      problemId,
      code,
      language,
      status: "Pending",
    });

    // Push job to queue
    await submissionQueue.add("evaluate-submission", 
      {submissionId: submission._id},
      {
        attempts: 3,
        backoff: {
          type: "exponential",
          delay: 3000,
        },
        removeOnComplete: true,
        removeOnFail: false,
      }
      
    );

    return res.status(201).json({
      message: "Submission queued successfully",
      submissionId: submission._id,
      status: "Pending",
    });

  } catch (error) {
    console.error("Submission Controller Error:", error);
    return res.status(500).json({
      message: "Error creating submission",
      error: error.message
    });
  }
};

// Get submission history for a problem
const getSubmissionHistory = async (req, res) => {
  try {
    const { problemId } = req.params;

    const submissions = await Submission.find({
        problemId,
        userId: req.user._id,
      })
  .sort({ createdAt: -1 })
  .select("-code -__v");

  return res.status(200).json(submissions);

  } catch (error) {
    console.error("History Fetch Error:", error);
    return res.status(500).json({
      message: "Error fetching submission history",
      error: error.message,
    });
  }
};

const getSubmissionById = async (req, res) => {
  const { submissionId } = req.params;
  if (!isObjectIdOrHexString(submissionId)) {
    return res.status(400).json({ message: "Invalid submission ID" });
  }
  try {
    const submission = await Submission.findOne({ _id: submissionId, userId: req.user._id })
      .select("-code -__v");

    if (!submission) {
      return res.status(404).json({ message: "Submission not found" });
    }

    res.status(200).json(submission);

  } catch (error) {
    res.status(500).json({
      message: "Error fetching submission",
      error: error.message
    });
  }
};

const runCode = async (req, res) => {
  try {
    const { problemId, code, language } = req.body;
    const result = await evaluateRunCode(problemId, code, language);
    return res.status(200).json(result);
  } catch (error) {
    console.error("Run Code Controller Error:", error);
    return res.status(500).json({ message: "Error running code", error: error.message });
  }
};

module.exports = {
  createSubmission,
  getSubmissionHistory,
  getSubmissionById,
  runCode,
  validateSubmission,
};
