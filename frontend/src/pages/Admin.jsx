import { useEffect, useState } from "react";
import { problemsAPI } from "../services/api";
import Navbar from "../components/Navbar";
import { Plus, Edit2, Trash2, X, PlusCircle, MinusCircle } from "lucide-react";

const initialFormState = {
  title: "",
  difficulty: "easy",
  description: "",
  sampleInput: "",
  sampleOutput: "",
  testCases: [{ input: "", output: "", isHidden: false }],
};

function Admin() {
  const [problems, setProblems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  
  // Pagination State
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const limit = 10;

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState(initialFormState);
  const [formLoading, setFormLoading] = useState(false);
  const [formError, setFormError] = useState("");

  const fetchProblems = async () => {
    setLoading(true);
    try {
      const res = await problemsAPI.getAll({ page: currentPage, limit });
      setProblems(res.data.problems || []);
      setTotalPages(res.data.pagination?.totalPages || 1);
      setTotalCount(res.data.pagination?.total || 0);
    } catch (err) {
      setError("CRITICAL_ERROR: DATA_LOAD_FAILED");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProblems();
  }, [currentPage]);

  // Handle Form changes
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  // Handle Test Case changes
  const handleTestCaseChange = (index, field, value) => {
    const newTestCases = [...formData.testCases];
    newTestCases[index][field] = value;
    setFormData({ ...formData, testCases: newTestCases });
  };

  const addTestCase = () => {
    setFormData({
      ...formData,
      testCases: [...formData.testCases, { input: "", output: "", isHidden: false }],
    });
  };

  const removeTestCase = (index) => {
    if (formData.testCases.length === 1) return; // Prevent removing last test case
    const newTestCases = formData.testCases.filter((_, i) => i !== index);
    setFormData({ ...formData, testCases: newTestCases });
  };

  const openModal = async (problem = null) => {
    if (problem) {
      setEditingId(problem._id);
      setFormLoading(true);
      setIsModalOpen(true);
      try {
        const res = await problemsAPI.getById(problem._id);
        setFormData({
          title: res.data.title || "",
          difficulty: res.data.difficulty || "easy",
          description: res.data.description || "",
          sampleInput: res.data.sampleInput || "",
          sampleOutput: res.data.sampleOutput || "",
          testCases: res.data.testCases && res.data.testCases.length > 0 
            ? res.data.testCases 
            : [{ input: "", output: "", isHidden: false }],
        });
      } catch (err) {
        setFormError("Failed to fetch problem details.");
      } finally {
        setFormLoading(false);
      }
    } else {
      setEditingId(null);
      setFormData(initialFormState);
      setIsModalOpen(true);
    }
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setFormData(initialFormState);
    setFormError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormLoading(true);
    setFormError("");
    
    try {
      if (editingId) {
        await problemsAPI.update(editingId, formData);
      } else {
        await problemsAPI.create(formData);
      }
      closeModal();
      fetchProblems(); // Refresh list
    } catch (err) {
      setFormError(err.response?.data?.message || "Failed to save problem.");
    } finally {
      setFormLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("WARNING: Are you sure you want to permanently delete this problem and all its submissions?")) return;
    
    try {
      await problemsAPI.delete(id);
      fetchProblems();
    } catch (err) {
      alert(err.response?.data?.message || "Failed to delete problem.");
    }
  };

  return (
    <div className="min-h-screen bg-mesh-brutal flex flex-col font-mono text-white">
      <Navbar />

      <main className="flex-1 p-8 max-w-5xl mx-auto w-full relative">
        <section className="mb-10 flex justify-between items-end border-b-2 border-border pb-4">
          <div>
            <h1 className="text-4xl font-black uppercase tracking-tighter mb-2 text-error">
              [ ADMIN_PANEL ]
            </h1>
            <div className="text-[10px] text-text-dim font-black uppercase tracking-widest">
              ROOT_ACCESS_GRANTED // MANAGING_DATABASE
            </div>
          </div>
          <button 
            onClick={() => openModal()}
            className="btn-brutal bg-accent text-black font-black flex items-center gap-2"
          >
            <Plus size={16} /> NEW_PROBLEM
          </button>
        </section>

        <div className="border-2 border-border bg-black mb-4">
          {loading ? (
            <div className="p-20 text-center text-text-dim text-xs font-black animate-pulse">
               FETCHING_DATA_STREAM...
            </div>
          ) : error ? (
            <div className="p-20 text-center text-error text-xs font-black">
              {error}
            </div>
          ) : (
            <table className="w-full border-collapse">
              <thead className="border-b-2 border-border bg-surface">
                <tr>
                  <th className="px-4 py-3 text-[10px] font-black text-text-dim uppercase text-left">#ID</th>
                  <th className="px-4 py-3 text-[10px] font-black text-text-dim uppercase text-left">TITLE</th>
                  <th className="px-4 py-3 text-[10px] font-black text-text-dim uppercase text-center">DIFFICULTY</th>
                  <th className="px-4 py-3 text-[10px] font-black text-text-dim uppercase text-right">ACTIONS</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {problems.length === 0 ? (
                  <tr>
                    <td colSpan="4" className="p-10 text-center text-text-dim text-xs font-black uppercase">
                      NO_ENTRIES_FOUND
                    </td>
                  </tr>
                ) : (
                  problems.map((p) => (
                    <tr key={p._id} className="hover:bg-surface transition-colors">
                      <td className="p-4 text-xs font-black text-text-muted">{p._id.slice(-6)}</td>
                      <td className="p-4 text-sm font-bold truncate max-w-[200px]">{p.title}</td>
                      <td className="p-4 text-center">
                        <span className={`text-[10px] px-2 py-1 uppercase font-black border
                          ${p.difficulty === 'easy' ? 'text-success border-success/30' : 
                            p.difficulty === 'medium' ? 'text-yellow-500 border-yellow-500/30' : 
                            'text-error border-error/30'}`}>
                          {p.difficulty}
                        </span>
                      </td>
                      <td className="p-4 text-right flex justify-end gap-2">
                        <button 
                          onClick={() => openModal(p)}
                          className="p-2 bg-surface border border-border hover:border-accent hover:text-accent transition-colors"
                        >
                          <Edit2 size={14} />
                        </button>
                        <button 
                          onClick={() => handleDelete(p._id)}
                          className="p-2 bg-surface border border-border hover:border-error hover:text-error transition-colors"
                        >
                          <Trash2 size={14} />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          )}
        </div>

        {/* Pagination Controls */}
        {!loading && !error && totalPages > 1 && (
          <div className="flex justify-end gap-2">
            <button 
              disabled={currentPage === 1}
              onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
              className="btn-brutal-secondary disabled:opacity-30"
            >
              [ PREV ]
            </button>
            <span className="px-4 flex items-center text-xs font-black text-text-muted">
              {currentPage} / {totalPages}
            </span>
            <button 
              disabled={currentPage === totalPages}
              onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
              className="btn-brutal-secondary disabled:opacity-30"
            >
              [ NEXT ]
            </button>
          </div>
        )}

      </main>

      {/* Editor Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 overflow-y-auto">
          <div className="bg-black border-2 border-border w-full max-w-3xl my-8 relative">
            <div className="bg-surface border-b-2 border-border p-4 flex justify-between items-center sticky top-0 z-10">
              <h2 className="text-xl font-black uppercase text-accent">
                {editingId ? "EDIT_PROBLEM" : "CREATE_PROBLEM"}
              </h2>
              <button onClick={closeModal} className="text-text-muted hover:text-white transition-colors">
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 flex flex-col gap-6">
              {formError && (
                <div className="bg-error/10 border border-error text-error p-3 text-xs font-black">
                  [ERROR]: {formError}
                </div>
              )}

              {/* Title & Difficulty */}
              <div className="flex gap-4">
                <div className="flex-1 flex flex-col gap-2">
                  <label className="text-[10px] font-black text-text-muted uppercase tracking-widest">TITLE</label>
                  <input
                    type="text"
                    name="title"
                    value={formData.title}
                    onChange={handleChange}
                    required
                    className="input-brutal bg-surface border-border focus:border-accent"
                  />
                </div>
                <div className="flex flex-col gap-2 w-40">
                  <label className="text-[10px] font-black text-text-muted uppercase tracking-widest">DIFFICULTY</label>
                  <select
                    name="difficulty"
                    value={formData.difficulty}
                    onChange={handleChange}
                    className="input-brutal bg-surface border-border focus:border-accent cursor-pointer"
                  >
                    <option value="easy">EASY</option>
                    <option value="medium">MEDIUM</option>
                    <option value="hard">HARD</option>
                  </select>
                </div>
              </div>

              {/* Description */}
              <div className="flex flex-col gap-2">
                <label className="text-[10px] font-black text-text-muted uppercase tracking-widest">DESCRIPTION</label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  required
                  rows={6}
                  className="input-brutal bg-surface border-border focus:border-accent font-mono text-sm resize-y"
                  placeholder="Problem statement goes here..."
                />
              </div>

              {/* Samples */}
              <div className="flex gap-4">
                <div className="flex-1 flex flex-col gap-2">
                  <label className="text-[10px] font-black text-text-muted uppercase tracking-widest">SAMPLE INPUT (VISIBLE)</label>
                  <textarea
                    name="sampleInput"
                    value={formData.sampleInput}
                    onChange={handleChange}
                    rows={3}
                    className="input-brutal bg-surface border-border focus:border-accent font-mono text-sm"
                  />
                </div>
                <div className="flex-1 flex flex-col gap-2">
                  <label className="text-[10px] font-black text-text-muted uppercase tracking-widest">SAMPLE OUTPUT (VISIBLE)</label>
                  <textarea
                    name="sampleOutput"
                    value={formData.sampleOutput}
                    onChange={handleChange}
                    rows={3}
                    className="input-brutal bg-surface border-border focus:border-accent font-mono text-sm"
                  />
                </div>
              </div>

              {/* Test Cases */}
              <div className="border-t-2 border-border pt-6 mt-2">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-sm font-black uppercase text-accent tracking-widest">TEST_CASES_ARRAY</h3>
                  <button type="button" onClick={addTestCase} className="text-accent hover:text-white flex items-center gap-1 text-[10px] font-black uppercase">
                    <PlusCircle size={14} /> ADD_CASE
                  </button>
                </div>
                
                <div className="flex flex-col gap-4">
                  {formData.testCases.map((tc, index) => (
                    <div key={index} className="flex gap-4 items-start bg-surface p-4 border border-border">
                      <div className="text-[10px] font-black text-text-dim w-6 mt-3">#{index + 1}</div>
                      <div className="flex-1 flex flex-col gap-2">
                        <textarea
                          value={tc.input}
                          onChange={(e) => handleTestCaseChange(index, "input", e.target.value)}
                          placeholder="Input..."
                          rows={2}
                          required
                          className="input-brutal bg-black border-border focus:border-accent font-mono text-xs"
                        />
                      </div>
                      <div className="flex-1 flex flex-col gap-2">
                        <textarea
                          value={tc.output}
                          onChange={(e) => handleTestCaseChange(index, "output", e.target.value)}
                          placeholder="Expected Output..."
                          rows={2}
                          required
                          className="input-brutal bg-black border-border focus:border-accent font-mono text-xs"
                        />
                      </div>
                      <div className="flex flex-col items-center justify-between h-full gap-4 mt-2">
                        <label className="flex items-center gap-2 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={tc.isHidden}
                            onChange={(e) => handleTestCaseChange(index, "isHidden", e.target.checked)}
                            className="accent-error w-4 h-4 cursor-pointer"
                          />
                          <span className="text-[10px] font-black uppercase tracking-widest text-text-muted">HIDDEN</span>
                        </label>
                        <button
                          type="button"
                          onClick={() => removeTestCase(index)}
                          disabled={formData.testCases.length === 1}
                          className="text-error hover:text-white disabled:opacity-30 disabled:cursor-not-allowed"
                          title="Remove Test Case"
                        >
                          <MinusCircle size={16} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Submit */}
              <div className="border-t-2 border-border pt-6 flex justify-end gap-4 mt-4 sticky bottom-0 bg-black pb-2">
                <button type="button" onClick={closeModal} className="btn-brutal-secondary">
                  [ CANCEL ]
                </button>
                <button 
                  type="submit" 
                  disabled={formLoading}
                  className="btn-brutal bg-accent text-black font-black disabled:opacity-50"
                >
                  {formLoading ? "SAVING..." : "[ COMMIT_CHANGES ]"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Admin;
