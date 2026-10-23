const axios = require("axios");
const Problem = require("../models/problem.model.js");

const judgeLanguages = new Map([
  ["cpp", 54],
  ["java", 62],
  ["python", 71],
  ["javascript", 63],
  ["c", 50],
]);

const getFailureVerdict = ({ status, stderr, compile_output: compileOutput, message }) => {
  const statusId = status?.id;
  let verdict;
  if (statusId === 5) verdict = "Time Limit Exceeded";
  else if (statusId === 6) verdict = "Compilation Error";
  else if (statusId >= 7 && statusId <= 12) verdict = "Runtime Error";
  else {
    console.error("Judge0 could not evaluate the submission:", status?.description, message);
    return { status: "Execution Error", output: "Judge0 could not evaluate the submission." };
  }

  const diagnostics = stderr || compileOutput;
  return { status: verdict, output: diagnostics ? Buffer.from(diagnostics, "base64").toString() : "" };
};

// 🔁 Retry wrapper for Judge0
async function callJudge0WithRetry(config, retries = 3) {
  try {
    const response = await axios(config);
    return response.data;
  } catch (error) {
    console.error("Judge0 Error:", error.response?.data || error.message);

    if (retries > 0) {
      console.log(`Retrying Judge0... (${3 - retries + 1})`);
      await new Promise(res => setTimeout(res, 1000));
      return callJudge0WithRetry(config, retries - 1);
    }

    throw error;
  }
}

// ✅ Normalize function (GLOBAL - correct placement)
const normalize = (str) => {
  return str
    .trim()
    .replace(/\r/g, "")
    .split(/\s+/)   // split on any whitespace
    .join(" ");     // normalize to single space
};

const evaluateSubmission = async (submission) => {
  try {
    const problem = await Problem.findById(submission.problemId);

    if (!problem) {
      return { status: "Error", output: "Problem not found" };
    }

    let executionTime = null;
    let memoryUsed = null;

    for (let i = 0; i < problem.testCases.length; i++) {
      const testCase = problem.testCases[i];

      const result = await runCode(submission.code, testCase.input, submission.language);

      if (result.error) {
        return { status: "Execution Error", output: result.error };
      }

      // ❌ Compilation / Runtime / TLE
      if (!result.status || result.status.id !== 3) {
        return getFailureVerdict(result);
      }

      // ✅ Capture stats
      executionTime = result.time;
      memoryUsed = result.memory;

      // ✅ Normalize outputs
      const userOutput = result.stdout
        ? normalize(Buffer.from(result.stdout, "base64").toString())
        : "";

      const expectedOutput = normalize(testCase.output);

      // ❌ Wrong Answer check
      if (userOutput !== expectedOutput) {
        if (testCase.isHidden) {
          return {
            status: "Wrong Answer",
            message: "Failed on hidden test case",
            failedTestCase: i + 1,
          };
        }

        return {
          status: "Wrong Answer",
          message: "Failed on sample test case",
          failedTestCase: i + 1,
          yourOutput: userOutput,
          expectedOutput: expectedOutput,
        };
      }
    }

    // ✅ All test cases passed
    return {
      status: "Accepted",
      output: "All test cases passed",
      executionTime,
      memoryUsed,
    };

  } catch (err) {
    console.error("Evaluation Error:", err.message);

    return {
      status: "Error",
      message: "Judge0 timeout / API failed. Please try again.",
      executionTime: null,
      memoryUsed: null,
      failedTestCase: null,
    };
  }
};

const runCode = async (sourceCode, input, language) => {
  // Map our frontend language IDs to Judge0 IDs
  const languageId = judgeLanguages.get(language) ?? 54;
  const baseUrl = (process.env.JUDGE0_API_URL || "https://ce.judge0.com").replace(/\/+$/, "");
  const authToken = process.env.JUDGE0_AUTH_TOKEN;

  try {
    const data = await callJudge0WithRetry({
      method: "POST",
      url: `${baseUrl}/submissions?base64_encoded=true&wait=true`,
      timeout: 10000,
      data: {
        language_id: languageId,
        source_code: Buffer.from(sourceCode).toString("base64"),
        stdin: Buffer.from(input).toString("base64"),
      },
      headers: {
        "Content-Type": "application/json",
        ...(authToken && { "X-Auth-Token": authToken }),
      },
    });

    return data;
  } catch (error) {
    console.error("Final Judge0 Failure:", error.message);
    return { error: "Execution Error" };
  }
};

const evaluateRunCode = async (problemId, code, language) => {
  try {
    const problem = await Problem.findById(problemId);
    if (!problem) return { status: "Error", message: "Problem not found" };

    const visibleTestCases = problem.testCases.filter(tc => !tc.isHidden);
    if (visibleTestCases.length === 0) {
      return { status: "Error", message: "No visible test cases for this problem" };
    }

    let executionTime = 0;
    let memoryUsed = 0;

    for (let i = 0; i < visibleTestCases.length; i++) {
      const testCase = visibleTestCases[i];
      const result = await runCode(code, testCase.input, language);

      if (result.error) return { status: "Execution Error", output: result.error };

      if (!result.status || result.status.id !== 3) {
        return {
          ...getFailureVerdict(result),
          failedTestCase: i + 1
        };
      }

      executionTime = Math.max(executionTime, parseFloat(result.time || 0));
      memoryUsed = Math.max(memoryUsed, parseInt(result.memory || 0));

      const userOutput = result.stdout ? normalize(Buffer.from(result.stdout, "base64").toString()) : "";
      const expectedOutput = normalize(testCase.output);

      if (userOutput !== expectedOutput) {
        return {
          status: "Wrong Answer",
          message: "Failed on sample test case",
          failedTestCase: i + 1,
          output: userOutput,
          expectedOutput: expectedOutput,
        };
      }
    }

    return {
      status: "Accepted",
      output: "All visible test cases passed",
      executionTime,
      memoryUsed,
    };
  } catch (err) {
    console.error("Run Code Error:", err);
    return { status: "Error", message: "Failed to run code" };
  }
};

module.exports = {
  evaluateSubmission,
  evaluateRunCode,
  judgeLanguages,
};
