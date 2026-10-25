import axios from "axios";

// ─── Axios Instance ──────────────────────────────────────────────────────────
const API = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api",
  timeout: 15000, // 15 second timeout
});

// Attach JWT to every request automatically
API.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Handle 401 globally (token expired / invalid)
API.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      // Redirect to login if needed (without hard-coding React router here)
      window.location.href = "/login";
    }
    return Promise.reject(error);
  }
);

export default API;

// ─── Auth API ─────────────────────────────────────────────────────────────────
export const authAPI = {
  /**
   * POST /auth/register
   * Body: { name, email, password }
   * Returns: { message, token, user: { id, name, email, role } }
   */
  register: (data) => API.post("/auth/register", data),

  /**
   * POST /auth/login
   * Body: { email, password }
   * Returns: { message, token, user: { id, name, email, role } }
   */
  login: (data) => API.post("/auth/login", data),
};

// ─── Problems API ─────────────────────────────────────────────────────────────
export const problemsAPI = {
  /**
   * GET /problems  [Auth required]
   * Returns: [{ _id, title, difficulty }]
   */
  getAll: (params) => API.get("/problems", { params }),

  /**
   * GET /problems/:id
   * Returns: { _id, title, difficulty, description, sampleInput, sampleOutput, testCases (visible only) }
   */
  getById: (id) => API.get(`/problems/${id}`),

  /**
   * GET /problems/:id/stats
   * Returns: { totalSubmissions, acceptedSubmissions, acceptanceRate }
   */
  getStats: (id) => API.get(`/problems/${id}/stats`),

  /**
   * GET /problems/potd  [Auth required]
   * Returns: { _id, title, difficulty }
   */
  getPOTD: () => API.get("/problems/potd"),

  /**
   * POST /problems  [Admin required]
   * Body: { title, difficulty, description, sampleInput, sampleOutput, testCases }
   */
  create: (data) => API.post("/problems", data),

  /**
   * PUT /problems/:id  [Admin required]
   * Body: { title, difficulty, description, sampleInput, sampleOutput, testCases }
   */
  update: (id, data) => API.put(`/problems/${id}`, data),

  /**
   * DELETE /problems/:id  [Admin required]
   */
  delete: (id) => API.delete(`/problems/${id}`),
};

// ─── Submissions API ──────────────────────────────────────────────────────────
export const submissionsAPI = {
  /**
   * POST /submissions  [Auth required]
   * Body: { problemId, code, language }
   * Returns: { message, submissionId, status: "Pending" }
   */
  create: (data) => API.post("/submissions", data),

  /**
   * GET /submissions/:submissionId  [Auth required]
   * Returns: { _id, problemId, language, status, executionTime, memoryUsed, failedTestCase, output, createdAt }
   */
  getById: (submissionId) => API.get(`/submissions/${submissionId}`),

  /**
   * GET /submissions/history/:problemId  [Auth required]
   * Returns: [{ _id, language, status, executionTime, memoryUsed, failedTestCase, createdAt }]
   */
  getHistory: (problemId) => API.get(`/submissions/history/${problemId}`),

  /**
   * POST /submissions/run  [Auth required]
   * Body: { problemId, code, language }
   * Returns: { status, output, executionTime, memoryUsed, failedTestCase? }
   */
  runCode: (data) => API.post("/submissions/run", data),
};

// ─── User Profile API ─────────────────────────────────────────────────────────
export const userAPI = {
  /**
   * GET /users/profile  [Auth required]
   * Returns: { user, stats, languages, heatmap, badges, recentActivity }
   */
  getProfile: () => API.get("/users/profile"),

  /**
   * PATCH /users/profile  [Auth required]
   * Body: { bio?, location?, githubUrl?, linkedinUrl?, websiteUrl? }
   * Returns: { message, user }
   */
  updateProfile: (data) => API.patch("/users/profile", data),

  /**
   * POST /users/upload-avatar  [Auth required]
   * Body: FormData { avatar: File }
   * Returns: { message, profilePicture, user }
   */
  uploadAvatar: (formData) =>
    API.post("/users/upload-avatar", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    }),
};

// ─── Leaderboard API ──────────────────────────────────────────────────────────
export const leaderboardAPI = {
  /**
   * GET /leaderboard  [Auth required]
   * Returns: [{ userId, name, profilePicture, solvedCount }]
   */
  getOverall: () => API.get("/leaderboard"),

  /**
   * GET /leaderboard/daily  [Auth required]
   * Returns: [{ userId, name, profilePicture, solvedCount }]
   */
  getDaily: () => API.get("/leaderboard/daily"),
};
