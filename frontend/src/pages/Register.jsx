import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import client from "../api/client";

const Register = () => {
  const [formData, setFormData] = useState({
    full_name: "",
    email: "",
    password: "",
    confirm_password: ""
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (formData.password !== formData.confirm_password) {
      return setError("Passwords do not match");
    }
    
    setLoading(true);
    setError("");
    try {
      await client.post("/auth/register", {
        full_name: formData.full_name,
        email: formData.email,
        password: formData.password
      });
      navigate("/login", { state: { message: "Registration successful! Please log in." } });
    } catch (err) {
      setError(err.response?.data?.detail || "Registration failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center p-6">
      <div className="w-full max-w-md glass-card overflow-hidden border-slate-700/30">
        <div className="h-1.5 w-full bg-gradient-to-r from-indigo-500 via-blue-500 to-indigo-500 opacity-80"></div>
        <div className="p-10">
          <div className="text-center mb-10">
            <h1 className="text-5xl font-black tracking-tighter bg-gradient-to-r from-indigo-500 to-blue-500 bg-clip-text text-transparent mb-3 italic uppercase">
              Register<span className="text-white not-italic">_</span>
            </h1>
            <p className="text-slate-500 font-black text-[10px] uppercase tracking-[0.3em]">Initialize New Personnel Profile</p>
          </div>

          {error && (
            <div className="bg-rose-500/10 border border-rose-500/20 text-rose-400 p-4 rounded-xl text-xs font-bold mb-8 flex items-center gap-3">
              <span className="text-lg">!</span>
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-1.5">
              <label className="block text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] px-1">Full Name</label>
              <input 
                type="text" required className="finance-input"
                value={formData.full_name}
                onChange={(e) => setFormData({...formData, full_name: e.target.value})}
                placeholder="John Doe"
              />
            </div>
            <div className="space-y-1.5">
              <label className="block text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] px-1">Email Address</label>
              <input 
                type="email" required className="finance-input"
                value={formData.email}
                onChange={(e) => setFormData({...formData, email: e.target.value})}
                placeholder="john@example.com"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="block text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] px-1">Password</label>
                <input 
                  type="password" required className="finance-input"
                  value={formData.password}
                  onChange={(e) => setFormData({...formData, password: e.target.value})}
                  placeholder="••••••••"
                />
              </div>
              <div className="space-y-1.5">
                <label className="block text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] px-1">Confirm</label>
                <input 
                  type="password" required className="finance-input"
                  value={formData.confirm_password}
                  onChange={(e) => setFormData({...formData, confirm_password: e.target.value})}
                  placeholder="••••••••"
                />
              </div>
            </div>

            <button 
              type="submit" disabled={loading}
              className="finance-btn-primary finance-btn w-full !py-5 text-[10px] font-black uppercase tracking-[0.3em] mt-4 group border border-white/10"
            >
              {loading ? "INITIALIZING..." : "PROPOSE REGISTRATION"}
              {!loading && <span className="group-hover:translate-x-1 transition-transform ml-1">→</span>}
            </button>
          </form>

          <div className="mt-10 text-center">
            <p className="text-slate-500 text-xs font-bold">
              Already have an account?{" "}
              <Link to="/login" className="text-indigo-400 hover:text-indigo-300 transition-colors capitalize font-bold">Log In</Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Register;
