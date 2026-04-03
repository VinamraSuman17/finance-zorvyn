import { useState, useEffect } from "react";
import { useNavigate, useLocation, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    if (location.state?.message) {
      setSuccess(location.state.message);
    }
  }, [location]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    try {
      await login(email, password);
      navigate("/");
    } catch (err) {
      setError("Invalid email or password");
    }
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center p-6">
      <div className="w-full max-w-md glass-card overflow-hidden border-slate-700/30">
        <div className="h-1.5 w-full bg-gradient-to-r from-indigo-500 via-blue-500 to-indigo-500 opacity-80"></div>
        <div className="p-10">
          <div className="text-center mb-10">
            <h1 className="text-5xl font-black tracking-tighter bg-gradient-to-r from-indigo-500 to-blue-500 bg-clip-text text-transparent mb-3 italic">
              LOGIN<span className="text-white not-italic">_</span>
            </h1>
            <p className="text-slate-500 font-black text-[10px] uppercase tracking-[0.3em]">Identity Verification Required</p>
          </div>

          {error && (
            <div className="bg-rose-500/10 border border-rose-500/20 text-rose-400 p-4 rounded-xl text-xs font-bold mb-8 flex items-center gap-3">
              <span className="text-lg">!</span>
              {error}
            </div>
          )}

          {success && (
            <div className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 p-4 rounded-xl text-xs font-bold mb-8 flex items-center gap-3">
              <span className="text-lg">✓</span>
              {success}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <label className="block text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] px-1">Email Address</label>
              <input 
                type="email" required className="finance-input"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@company.com"
              />
            </div>
            <div className="space-y-2">
              <label className="block text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] px-1">Password</label>
              <input 
                type="password" required className="finance-input"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
              />
            </div>

            <button 
              type="submit" 
              className="finance-btn-primary finance-btn w-full !py-5 text-[10px] font-black uppercase tracking-[0.3em] mt-4 group border border-white/10"
            >
              Authorize Access 
              <span className="group-hover:translate-x-1 transition-transform">→</span>
            </button>
          </form>

          <div className="mt-10 text-center">
            <p className="text-slate-500 text-xs font-bold">
              New to the platform?{" "}
              <Link to="/register" className="text-indigo-400 hover:text-indigo-300 transition-colors">Create Account</Link>
            </p>
          </div>
          
          <div className="mt-10 pt-10 border-t border-slate-800/50 text-center">
            <p className="text-[10px] font-bold text-slate-600 uppercase tracking-widest leading-relaxed">
              Standard Access Credentials:<br/>
              <span className="text-slate-400 mt-1 block">admin@finance.com / analyst@finance.com</span>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
