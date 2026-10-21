const Problem = require("../models/problem.model.js");
const Submission = require("../models/submission.model.js");



const getAllProblems = async (req, res) => {
  try {
    const { page = 1, limit = 10, search = "", difficulty = "all", sortKey = "id", sortDir = "asc" } = req.query;
    
    // Build query for pagination
    const query = {};
    if (search) {
      query.title = { $regex: search, $options: "i" };
    }
    if (difficulty && difficulty !== "all") {
      query.difficulty = { $regex: new RegExp(`^${difficulty}$`, "i") };
    }

    // Build sort
    const sortObj = {};
    const dir = sortDir === "asc" ? 1 : -1;
    if (sortKey === "title") sortObj.title = dir;
    else if (sortKey === "difficulty") sortObj.difficulty = dir;
    else sortObj._id = dir;

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const parsedLimit = parseInt(limit);

    // Fetch paginated problems
    const problems = await Problem.find(query)
      .select("title difficulty")
      .sort(sortObj)
      .skip(skip)
      .limit(parsedLimit);

    const total = await Problem.countDocuments(query);
    const totalPages = Math.ceil(total / parsedLimit);

    // Fetch Global Stats
    const globalTotal = await Problem.countDocuments();
    const globalEasy = await Problem.countDocuments({ difficulty: { $regex: /^easy$/i } });
    const globalMedium = await Problem.countDocuments({ difficulty: { $regex: /^medium$/i } });
    const globalHard = await Problem.countDocuments({ difficulty: { $regex: /^hard$/i } });

    // If user is authenticated, check which problems they have solved
    let solvedProblemIds = new Set();
    let globalSolved = 0;
    if (req.user) {
      const acceptedSubmissions = await Submission.find({
        userId: req.user._id,
        status: "Accepted"
      }).select("problemId");

      solvedProblemIds = new Set(acceptedSubmissions.map(s => s.problemId.toString()));
      globalSolved = solvedProblemIds.size;
    }

    const problemsWithSolved = problems.map(p => ({
      ...p.toObject(),
      isSolved: solvedProblemIds.has(p._id.toString())
    }));

    res.status(200).json({
      problems: problemsWithSolved,
      pagination: {
        total,
        page: parseInt(page),
        totalPages
      },
      globalStats: {
        total: globalTotal,
        easy: globalEasy,
        medium: globalMedium,
        hard: globalHard,
        solved: globalSolved
      }
    });
  } catch (error) {
    console.error("Fetch Problems Error:", error);
    res.status(500).json({ message: "Error fetching problems" });
  }
};

const getProblemById = async (req, res) => {
  try {
    const problem = await Problem.findById(req.params.id);

    if (!problem) {
      return res.status(404).json({ message: "Problem not found" });
    }

    // Filter only visible test cases unless admin
    let returnTestCases;
    if (req.user && req.user.role === "admin") {
      returnTestCases = problem.testCases;
    } else {
      returnTestCases = problem.testCases
        .filter(tc => !tc.isHidden)
        .map(tc => ({
          input: tc.input,
          output: tc.output,
        }));
    }

    res.json({
      ...problem.toObject(),
      testCases: returnTestCases,
    });
  } catch (error) {
    res.status(500).json({ message: "Error fetching problem" });
  }
};

const getProblemStats = async (req, res) => {
  try {
    const { id } = req.params;

    // Total submissions
    const totalSubmissions = await Submission.countDocuments({
      problemId: id,
    });

    // Accepted submissions
    const acceptedSubmissions = await Submission.countDocuments({
      problemId: id,
      status: "Accepted",
    });

    // Calculate acceptance rate
    const acceptanceRate =
      totalSubmissions === 0
        ? 0
        : ((acceptedSubmissions / totalSubmissions) * 100).toFixed(2);

    return res.status(200).json({
      totalSubmissions,
      acceptedSubmissions,
      acceptanceRate: `${acceptanceRate}%`,
    });

  } catch (error) {
    console.error("Problem Stats Error:", error);
    return res.status(500).json({
      message: "Error fetching problem stats",
      error: error.message,
    });
  }
};
const getProblemOfTheDay = async (req, res) => {
  try {
    const problems = await Problem.find().select("_id title difficulty");
    if (problems.length === 0) {
      return res.status(404).json({ message: "No problems available" });
    }

    // Deterministic seed from today's date (YYYYMMDD)
    const now = new Date();
    const seed = now.getFullYear() * 10000 + (now.getMonth() + 1) * 100 + now.getDate();
    const index = seed % problems.length;

    const potd = problems[index];
    res.json({ _id: potd._id, title: potd.title, difficulty: potd.difficulty });
  } catch (error) {
    console.error("POTD Error:", error);
    res.status(500).json({ message: "Error fetching problem of the day" });
  }
};

const createProblem = async (req, res) => {
  try {
    const { title, difficulty, description, sampleInput, sampleOutput, testCases } = req.body;
    
    const problem = await Problem.create({
      title,
      difficulty,
      description,
      sampleInput,
      sampleOutput,
      testCases
    });

    res.status(201).json({ message: "Problem created successfully", problem });
  } catch (error) {
    console.error("Create Problem Error:", error);
    res.status(500).json({ message: "Error creating problem", error: error.message });
  }
};

const updateProblem = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, difficulty, description, sampleInput, sampleOutput, testCases } = req.body;

    const problem = await Problem.findByIdAndUpdate(
      id,
      { title, difficulty, description, sampleInput, sampleOutput, testCases },
      { new: true, runValidators: true }
    );

    if (!problem) {
      return res.status(404).json({ message: "Problem not found" });
    }

    res.status(200).json({ message: "Problem updated successfully", problem });
  } catch (error) {
    console.error("Update Problem Error:", error);
    res.status(500).json({ message: "Error updating problem", error: error.message });
  }
};

const deleteProblem = async (req, res) => {
  try {
    const { id } = req.params;
    
    const problem = await Problem.findByIdAndDelete(id);
    if (!problem) {
      return res.status(404).json({ message: "Problem not found" });
    }

    // Also delete associated submissions
    await Submission.deleteMany({ problemId: id });

    res.status(200).json({ message: "Problem deleted successfully" });
  } catch (error) {
    console.error("Delete Problem Error:", error);
    res.status(500).json({ message: "Error deleting problem", error: error.message });
  }
};

module.exports = {
  getAllProblems,
  getProblemById,
  getProblemStats,
  getProblemOfTheDay,
  createProblem,
  updateProblem,
  deleteProblem,
};