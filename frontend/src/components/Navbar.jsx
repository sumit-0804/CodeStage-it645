import { Link, useNavigate } from "react-router-dom";
import { useContext } from "react";
import { AuthContext } from "../context/auth";

/**
 * Navbar — Refactored to clean Tailwind CSS.
 */
function Navbar() {
  const navigate = useNavigate();
  const { user, logout } = useContext(AuthContext);

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <nav className="sticky top-0 z-50 shrink-0 border-b-2 border-border bg-black px-3 sm:px-6">
      <div className="flex w-full flex-wrap items-center justify-between gap-x-2 gap-y-1 py-2 lg:h-16 lg:flex-nowrap lg:py-0">
        
        {/* ── Logo ── */}
        <Link to="/home" className="group flex shrink-0 items-center gap-2 no-underline sm:gap-3">
          <div className="bg-accent text-black p-1.5 font-black text-lg transition-transform group-hover:scale-110">
            {">_"}
          </div>
          <span className="text-base font-black uppercase tracking-tighter text-white sm:text-xl">
            CODESTAGE
          </span>
        </Link>

        {/* ── Nav Links ── */}
        <div className="order-last flex w-full items-center gap-4 overflow-x-auto py-1.5 lg:order-none lg:w-auto lg:gap-5 xl:gap-8">
          <NavLink to="/home" label="HOME" />
          {user && (
            <>
              <NavLink to="/dashboard" label="DASHBOARD" />
              <NavLink to="/problems" label="PROBLEMS" />
              <NavLink to="/leaderboard" label="LEADERBOARD" />
              <NavLink to="/potd" label="POTD" />
              <NavLink to="/profile" label="PROFILE" />
            </>
          )}
        </div>

        {/* ── User Actions ── */}
        <div className="flex shrink-0 items-center">
          {user ? (
            <div className="flex items-center gap-4">
              <div className="hidden max-w-40 items-center gap-2 border border-border bg-surface px-3 py-1.5 text-[10px] font-black sm:flex">
                <span className="text-text-dim uppercase tracking-widest">USER:</span>
                <span className="truncate text-accent">{user.name}</span>
              </div>
              <button
                onClick={handleLogout}
                className="btn-brutal-secondary h-8 px-4"
              >
                SIGN_OUT
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-1.5 sm:gap-4">
              <Link
                to="/login"
                className="btn-brutal-secondary flex h-8 items-center justify-center px-2 sm:px-4"
              >
                SIGN_IN
              </Link>
              <Link
                to="/signup"
                className="btn-brutal flex h-8 items-center justify-center px-2 sm:px-4"
              >
                REGISTER
              </Link>
            </div>
          )}
        </div>

      </div>
    </nav>
  );
}

function NavLink({ to, label }) {
  return (
    <Link
      to={to}
      className="group flex shrink-0 items-center gap-1 text-[11px] font-black uppercase tracking-widest text-text-dim transition-colors hover:text-accent lg:gap-2"
    >
      <span className="opacity-0 group-hover:opacity-100 text-accent transition-opacity">[</span>
      {label}
      <span className="opacity-0 group-hover:opacity-100 text-accent transition-opacity">]</span>
    </Link>
  );
}

export default Navbar;
