import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const Navbar = () => {
  const { user, logout, isAdmin } = useAuth();

  if (!user) return null;

  return (
    <nav className="sticky top-6 z-50 mx-auto max-w-7xl px-4">
      <div className="glass-card px-8 py-4 flex items-center justify-between border-white/5 bg-slate-900/80">
        <div className="flex items-center space-x-12">
          <Link to="/" className="text-2xl font-black tracking-tighter bg-gradient-to-r from-indigo-500 to-blue-500 bg-clip-text text-transparent italic">
            FINANCE<span className="text-white not-italic">HUB</span>
          </Link>
          
          <div className="hidden md:flex items-center space-x-10 text-[11px] font-black uppercase tracking-[0.2em]">
            <Link to="/" className="text-slate-500 hover:text-white transition-colors">Overview</Link>
            <Link to="/records" className="text-slate-500 hover:text-white transition-colors">Ledger</Link>
            {isAdmin && (
              <Link to="/users" className="text-indigo-500 hover:text-indigo-400 transition-colors">Access</Link>
            )}
          </div>
        </div>

        <div className="flex items-center space-x-8">
          <div className="hidden sm:block text-right">
            <div className="text-xs font-black text-white uppercase tracking-wider">{user.full_name}</div>
            <div className="flex items-center justify-end gap-2 mt-1">
              <span className={`px-2 py-0.5 rounded text-[8px] font-black uppercase tracking-widest ${
                user.role === 'admin' ? 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20' :
                user.role === 'analyst' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' :
                'bg-slate-800 text-slate-500 border border-slate-700'
              }`}>
                {user.role}
              </span>
            </div>
          </div>

          <button 
            onClick={logout}
            className="finance-btn finance-btn-ghost !py-2 !px-5 text-[10px] font-black uppercase tracking-widest border-white/5"
          >
            Logout
          </button>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
