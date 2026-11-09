import { Link } from "react-router-dom";
import Navbar from "../components/Navbar";
import { useAuth } from "../context/AuthContext";
import { Terminal, Cpu, Trophy, Zap, ArrowRight, Shield } from "lucide-react";

/**
 * Home — Public Landing Page for CodeStage.
 * Beautiful retro-brutalist, dark grid, high contrast, and responsive layout.
 */
function Home() {
  const { user } = useAuth();

  return (
    <div className="min-h-screen bg-mesh-brutal flex flex-col font-mono text-white">
      <Navbar />

      <main className="flex-1 p-6 md:p-12 max-w-7xl mx-auto w-full flex flex-col justify-center">
        
        {/* ── Hero Grid ── */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center mb-16">
          
          {/* Hero Left: Text & CTA */}
          <div className="lg:col-span-7 flex flex-col gap-6">
            <div className="inline-flex items-center gap-2 border border-accent/30 bg-accent/5 px-3 py-1.5 self-start text-[10px] font-black text-accent tracking-widest uppercase">
              <Zap className="w-3.5 h-3.5" /> SYSTEM_ONLINE // VERSION_4.0
            </div>
            
            <h1 className="text-4xl md:text-6xl font-black tracking-tighter uppercase leading-none">
              DECIDE. CODE.<br />
              <span className="text-accent">DOMINATE.</span>
            </h1>
            
            <p className="text-text-muted text-sm md:text-base max-w-lg leading-relaxed">
              A high-contrast competitive programming environment built for speed, accuracy, and aggressive code execution. Compile and run challenges in sandbox-isolated environments.
            </p>

            <div className="flex flex-wrap gap-4 mt-2">
              {user ? (
                <>
                  <Link to="/dashboard" className="btn-brutal flex items-center gap-2">
                    GO_TO_DASHBOARD <ArrowRight className="w-4 h-4" />
                  </Link>
                  <Link to="/problems" className="btn-brutal-secondary flex items-center gap-2">
                    VIEW_PROBLEMS
                  </Link>
                </>
              ) : (
                <>
                  <Link to="/signup" className="btn-brutal flex items-center gap-2">
                    GET_STARTED <ArrowRight className="w-4 h-4" />
                  </Link>
                  <Link to="/login" className="btn-brutal-secondary flex items-center gap-2">
                    SIGN_IN_TO_SYSTEM
                  </Link>
                </>
              )}
            </div>
          </div>

          {/* Hero Right: Simulated Brutalist Terminal */}
          <div className="lg:col-span-5">
            <div className="border-2 border-border bg-black overflow-hidden shadow-[8px_8px_0_0_var(--color-border)]">
              <div className="terminal-header flex justify-between items-center border-b border-border bg-surface px-4 py-2 text-[10px] font-black text-text-dim uppercase tracking-widest">
                <span>TERMINAL://CODESTAGE-COMPILER</span>
                <span className="text-accent animate-pulse">● READY</span>
              </div>
              <div className="p-5 font-mono text-[11px] text-green-400 bg-black flex flex-col gap-2.5 overflow-x-auto min-h-[220px]">
                <div><span className="text-text-dim">$</span> ./run_diagnostics.sh</div>
                <div className="text-text-muted">Initializing neural sandbox isolation... [OK]</div>
                <div className="text-text-muted">Checking database connections... [OK]</div>
                <div className="text-text-muted">Verifying worker queue health... [OK]</div>
                <div><span className="text-text-dim">$</span> node execute_challenge.js --id=42</div>
                <div><span className="text-accent">{'>>'}</span> Compiling system...</div>
                <div className="text-white border-l-2 border-accent pl-2 my-1 py-1 bg-surface/50 font-bold">
                  TEST_CASE_1: <span className="text-success">PASSED</span> (42ms)<br />
                  TEST_CASE_2: <span className="text-success">PASSED</span> (51ms)<br />
                  TEST_CASE_3: <span className="text-success">PASSED</span> (38ms)
                </div>
                <div className="text-success font-black mt-1">STATUS: COMPILATION_SUCCESSFUL // SCORE: 100</div>
              </div>
            </div>
          </div>

        </div>

        {/* ── Features Section ── */}
        <section className="border-t border-border pt-12 mb-16">
          <h2 className="text-xs font-black uppercase tracking-widest text-accent mb-8">
            // PLATFORM_CAPABILITIES
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            
            <div className="card-brutal flex flex-col gap-4">
              <div className="bg-accent/10 border border-accent/20 p-2.5 text-accent self-start">
                <Cpu className="w-5 h-5" />
              </div>
              <h3 className="text-sm font-black uppercase tracking-tight">01 / NEURAL_DRILLS</h3>
              <p className="text-text-muted text-xs leading-relaxed">
                Compile languages inside clean sandbox docker execution instances with millisecond level reporting and error analysis.
              </p>
            </div>

            <div className="card-brutal flex flex-col gap-4">
              <div className="bg-success/10 border border-success/20 p-2.5 text-success self-start">
                <Trophy className="w-5 h-5" />
              </div>
              <h3 className="text-sm font-black uppercase tracking-tight">02 / LEADERBOARD</h3>
              <p className="text-text-muted text-xs leading-relaxed">
                Track optimization efficiencies, execution speeds, and pass-rates. Stack ranks automatically against global developers.
              </p>
            </div>

            <div className="card-brutal flex flex-col gap-4">
              <div className="bg-white/5 border border-border p-2.5 text-white self-start">
                <Shield className="w-5 h-5" />
              </div>
              <h3 className="text-sm font-black uppercase tracking-tight">03 / AUTH_SECURED</h3>
              <p className="text-text-muted text-xs leading-relaxed">
                Secure JWT cookie sessions, credentials hashing, and automated sign-on routines with standard security configurations.
              </p>
            </div>

          </div>
        </section>

        {/* ── System Statistics Banner ── */}
        <section className="bg-surface border-2 border-border p-8 grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
          <div>
            <div className="text-2xl md:text-3xl font-black text-white">100%</div>
            <div className="text-[9px] font-black text-text-dim tracking-widest uppercase mt-1">OPEN_SOURCE</div>
          </div>
          <div>
            <div className="text-2xl md:text-3xl font-black text-accent">{'< 150ms'}</div>
            <div className="text-[9px] font-black text-text-dim tracking-widest uppercase mt-1">EXECUTION_LATENCY</div>
          </div>
          <div>
            <div className="text-2xl md:text-3xl font-black text-white">4.0</div>
            <div className="text-[9px] font-black text-text-dim tracking-widest uppercase mt-1">CORE_ENGINE</div>
          </div>
          <div>
            <div className="text-2xl md:text-3xl font-black text-success">ONLINE</div>
            <div className="text-[9px] font-black text-text-dim tracking-widest uppercase mt-1">SANDBOX_WORKERS</div>
          </div>
        </section>

      </main>

      <footer className="p-6 border-t border-border text-center text-[10px] text-text-dim font-black tracking-[0.2em] mt-auto">
        CODESTAGE_V4.0 // AGGRESSIVE_INTERRUPT // © 2026
      </footer>
    </div>
  );
}

export default Home;
