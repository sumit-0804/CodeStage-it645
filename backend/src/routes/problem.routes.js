const express = require("express");
const router = express.Router();
const authMiddleware = require("../middleware/auth.middleware.js");
const adminMiddleware = require("../middleware/admin.middleware.js");
const {
  getAllProblems,
  getProblemById,
  getProblemStats,
  getProblemOfTheDay,
  createProblem,
  updateProblem,
  deleteProblem,
} = require("../controllers/problem.controller.js");

// Public/Candidate Routes
router.get("/", authMiddleware, getAllProblems);
router.get("/potd", authMiddleware, getProblemOfTheDay);
router.get("/:id/stats", authMiddleware, getProblemStats);
router.get("/:id", authMiddleware, getProblemById);

// Admin Routes
router.post("/", authMiddleware, adminMiddleware, createProblem);
router.put("/:id", authMiddleware, adminMiddleware, updateProblem);
router.delete("/:id", authMiddleware, adminMiddleware, deleteProblem);

module.exports = router;