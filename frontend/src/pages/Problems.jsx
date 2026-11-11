import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { problemsAPI } from "../services/api";
import ProblemCard from "../components/ProblemCard";
import Navbar from "../components/Navbar";

/**
 * Problems — Brutalist Problem Explorer refactored to clean Tailwind.
 */
function Problems() {
  const [problems, setProblems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [diffFilter, setDiffFilter] = useState("all");
  const [sortConfig, setSortConfig] = useState({ key: "id", direction: "asc" });

  // Pagination State
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  
  // Global Stats
  const [globalStats, setGlobalStats] = useState({
    easy: 0,
    medium: 0,
    hard: 0,
    solved: 0,
    total: 0
  });

  const limit = 10;

  useEffect(() => {
    // Reset to page 1 when filters or sort change
    setCurrentPage(1);
  }, [search, diffFilter, sortConfig]);

  useEffect(() => {
    const fetchProblems = async () => {
      setLoading(true);
      try {
        const res = await problemsAPI.getAll({
          page: currentPage,
          limit,
          search,
          difficulty: diffFilter,
          sortKey: sortConfig.key,
          sortDir: sortConfig.direction
        });
        
        setProblems(res.data.problems || []);
        setTotalPages(res.data.pagination?.totalPages || 1);
        setTotalCount(res.data.pagination?.total || 0);
        if (res.data.globalStats) {
          setGlobalStats(res.data.globalStats);
        }
      } catch (err) {
        setError("CRITICAL_ERROR: DATA_LOAD_FAILED");
      } finally {
        setLoading(false);
      }
    };
    
    // Add a slight debounce for search to avoid excessive API calls
    const timeoutId = setTimeout(() => {
      fetchProblems();
    }, 300);
    return () => clearTimeout(timeoutId);
  }, [currentPage, search, diffFilter, sortConfig]);

  const requestSort = (key) => {
    let direction = "asc";
    if (sortConfig.key === key && sortConfig.direction === "asc") direction = "desc";
    setSortConfig({ key, direction });
  };

  const sortArrow = (key) => {
    if (sortConfig.key !== key) return "[_]";
    return sortConfig.direction === "asc" ? "[▲]" : "[▼]";
  };

  return (
    <div className="min-h-screen bg-mesh-brutal flex flex-col font-mono text-white">
      <Navbar />

      <main className="flex-1 p-8 max-w-5xl mx-auto w-full">

        {/* ── Page Header ── */}
        <section className="mb-10">
          <h1 className="text-4xl font-black uppercase tracking-tighter mb-2">
            [ PROBLEM_SET ]
          </h1>
          <div className="text-[10px] text-text-dim font-black uppercase tracking-widest leading-loose">
            SCANNING_DIRECTORY... {globalStats.total} ENTRIES_DETECTED // STATUS: NOMINAL
          </div>
        </section>

        {/* ── Global Stats ── */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2.5 mb-8">
          <StatBox label="TOTAL_SOLVED" value={globalStats.solved} colorClass="text-accent" />
          <StatBox label="EASY_LEVEL" value={globalStats.easy} colorClass="text-success" />
          <StatBox label="MEDIUM_LEVEL" value={globalStats.medium} colorClass="text-yellow-500" />
          <StatBox label="HARD_LEVEL" value={globalStats.hard} colorClass="text-error" />
        </div>

        {/* ── Controls ── */}
        <div className="flex flex-col md:flex-row gap-4 mb-6">
          <div className="flex-1">
             <input
              type="text"
              placeholder="SEARCH_BY_OBJECTIVE..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="input-brutal border-2 h-11"
            />
          </div>

          <div className="flex bg-border p-0.5 gap-0.5 self-start md:self-stretch">
            {["all", "easy", "medium", "hard"].map((d) => (
              <button
                key={d}
                onClick={() => setDiffFilter(d)}
                className={`px-4 h-10 text-[10px] font-black uppercase transition-all duration-75 ${
                  diffFilter === d ? "bg-accent text-black" : "bg-black text-text-muted hover:text-white"
                }`}
              >
                {d}
              </button>
            ))}
          </div>
        </div>

        {/* ── Dataset ── */}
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
                  <th className="th-brutal" onClick={() => requestSort("id")}>
                    #ID {sortArrow("id")}
                  </th>
                  <th className="th-brutal text-left" onClick={() => requestSort("title")}>
                    SYSTEM_TITLE {sortArrow("title")}
                  </th>
                  <th className="th-brutal text-center" onClick={() => requestSort("difficulty")}>
                    COMPLEXITY {sortArrow("difficulty")}
                  </th>
                  <th className="th-brutal"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {problems.length === 0 ? (
                  <tr>
                    <td colSpan="4" className="p-20 text-center text-text-dim text-xs font-black uppercase tracking-widest">
                      // NO_MATCHING_OBJECTIVES_FOUND
                    </td>
                  </tr>
                ) : (
                  problems.map((p, i) => (
                    <ProblemCard key={p._id} problem={p} index={(currentPage - 1) * limit + i} />
                  ))
                )}
              </tbody>
            </table>
          )}
        </div>

        {/* ── Pagination & Footer Info ── */}
        {!loading && !error && (
          <div className="flex flex-col md:flex-row items-center justify-between gap-4 mt-6">
            <div className="text-[9px] text-text-dim font-black tracking-widest">
              DISPLAYING PAGE {currentPage} OF {totalPages} // {totalCount} TOTAL MATCHES
            </div>
            
            {totalPages > 1 && (
              <div className="flex gap-2">
                <button 
                  disabled={currentPage === 1}
                  onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                  className="btn-brutal-secondary disabled:opacity-30 disabled:cursor-not-allowed"
                >
                  [ PREV ]
                </button>
                <div className="flex gap-1 items-center px-2">
                  {[...Array(totalPages)].map((_, idx) => {
                    const pageNum = idx + 1;
                    // Show only a few pages around current to keep it clean
                    if (pageNum === 1 || pageNum === totalPages || (pageNum >= currentPage - 1 && pageNum <= currentPage + 1)) {
                      return (
                        <button
                          key={pageNum}
                          onClick={() => setCurrentPage(pageNum)}
                          className={`w-8 h-8 flex items-center justify-center text-[10px] font-black border transition-colors ${
                            currentPage === pageNum 
                              ? "bg-accent text-black border-accent" 
                              : "bg-black text-text-muted border-border hover:border-white"
                          }`}
                        >
                          {pageNum}
                        </button>
                      );
                    } else if (pageNum === currentPage - 2 || pageNum === currentPage + 2) {
                      return <span key={`dots-${pageNum}`} className="text-text-dim">..</span>;
                    }
                    return null;
                  })}
                </div>
                <button 
                  disabled={currentPage === totalPages}
                  onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                  className="btn-brutal-secondary disabled:opacity-30 disabled:cursor-not-allowed"
                >
                  [ NEXT ]
                </button>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}

function StatBox({ label, value, colorClass }) {
  return (
    <div className="border border-border bg-[#050505] p-4 flex flex-col gap-1 transition-colors hover:border-accent/30">
      <div className="text-[9px] font-black text-text-dim tracking-tight">{label}</div>
      <div className={`text-2xl font-black ${colorClass}`}>{value}</div>
    </div>
  );
}

// Add th-brutal to @layer components in index.css if needed, or use inline classes.
// I'll use a local constant for now since I didn't add th-brutal to index.css yet.
const thStyle = "px-4 py-3 text-[10px] font-black text-text-dim uppercase tracking-widest cursor-pointer select-none hover:text-white transition-colors duration-75";

export default Problems;
