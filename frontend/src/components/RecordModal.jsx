import { useState } from "react";
import client from "../api/client";

const INCOME_CATEGORIES = ["Salary", "Freelance", "Investment", "Bonus"];
const EXPENSE_CATEGORIES = ["Rent", "Utilities", "Groceries", "Transport", "Healthcare", "Entertainment", "Subscriptions"];

const RecordModal = ({ isOpen, onClose, onSave }) => {
  const [formData, setFormData] = useState({
    amount: "",
    type: "expense",
    category: "Rent",
    date: new Date().toISOString().split('T')[0],
    notes: ""
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (Number(formData.amount) <= 0) return setError("Amount must be greater than 0");
    
    setLoading(true);
    try {
      await client.post("/records/", formData);
      onSave();
      onClose();
    } catch (err) {
      setError(err.response?.data?.detail || "Failed to save record");
    } finally {
      setLoading(false);
    }
  };

  const categories = formData.type === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-md flex items-center justify-center z-[100] p-6">
      <div className="glass-card w-full max-w-lg border-slate-700/50 shadow-[0_0_50px_rgba(0,0,0,0.5)] overflow-hidden animate-in fade-in zoom-in duration-300">
        <div className="px-8 py-6 border-b border-slate-800/50 flex justify-between items-center bg-slate-900/40">
          <h2 className="text-2xl font-black tracking-tight text-white uppercase">New Transaction</h2>
          <button onClick={onClose} className="text-slate-500 hover:text-white transition-colors text-2xl leading-none font-light">&times;</button>
        </div>
        <form onSubmit={handleSubmit} className="p-8 space-y-6">
          {error && <div className="bg-rose-500/10 border border-rose-500/20 text-rose-400 p-4 rounded-xl text-xs font-bold mb-6 italic">! {error}</div>}
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="block text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] px-1">Leger Type</label>
              <select 
                className="finance-input text-xs font-bold"
                value={formData.type}
                onChange={(e) => setFormData({...formData, type: e.target.value, category: e.target.value === 'income' ? 'Salary' : 'Rent'})}
              >
                <option value="income">Income (+)</option>
                <option value="expense">Expense (-)</option>
              </select>
            </div>
            <div className="space-y-2">
              <label className="block text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] px-1">Amount ($)</label>
              <input 
                type="number" step="0.01" required
                className="finance-input text-xs font-bold tabular-nums"
                value={formData.amount}
                onChange={(e) => setFormData({...formData, amount: e.target.value})}
                placeholder="0.00"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="block text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] px-1">Category</label>
              <select 
                className="finance-input text-xs font-bold"
                value={formData.category}
                onChange={(e) => setFormData({...formData, category: e.target.value})}
              >
                {categories.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div className="space-y-2">
              <label className="block text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] px-1">Entry Date</label>
              <input 
                type="date" required
                className="finance-input text-xs font-bold"
                value={formData.date}
                onChange={(e) => setFormData({...formData, date: e.target.value})}
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="block text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] px-1">Notes (Optional)</label>
            <textarea 
              className="finance-input min-h-[100px] text-xs font-medium leading-relaxed resize-none"
              value={formData.notes}
              onChange={(e) => setFormData({...formData, notes: e.target.value})}
              placeholder="Provide transaction context..."
            />
          </div>

          <div className="flex gap-4 pt-6 border-t border-slate-800/50">
            <button type="button" onClick={onClose} className="finance-btn finance-btn-ghost flex-1 text-[10px] font-black uppercase tracking-widest">Discard</button>
            <button type="submit" disabled={loading} className="finance-btn finance-btn-primary flex-[2] text-[10px] font-black uppercase tracking-widest disabled:opacity-30 group shadow-indigo-500/10">
              {loading ? 'Processing...' : 'Commit Transaction'}
              {!loading && <span className="group-hover:translate-x-1 transition-transform ml-1">→</span>}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default RecordModal;
