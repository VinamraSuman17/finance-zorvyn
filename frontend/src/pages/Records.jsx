import { useEffect, useState } from "react";
import client from "../api/client";
import { useAuth } from "../context/AuthContext";
import RecordModal from "../components/RecordModal";

const Records = () => {
  const { isAdmin } = useAuth();
  const [data, setData] = useState({ items: [], total: 0, page: 1, total_pages: 0 });
  const [filters, setFilters] = useState({ page: 1, page_size: 10, type: "", category: "", date_from: "", date_to: "" });
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const fetchRecords = async () => {
    setLoading(true);
    try {
      const params = Object.fromEntries(Object.entries(filters).filter(([_, v]) => v !== ""));
      const { data } = await client.get("/records/", { params });
      setData(data);
    } catch (err) {
      console.error("Failed to fetch records", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRecords();
  }, [filters]);

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this record?")) return;
    try {
      await client.delete(`/records/${id}`);
      fetchRecords();
    } catch (err) {
      alert("Failed to delete record");
    }
  };

  const handleFilterChange = (e) => {
    setFilters({ ...filters, [e.target.name]: e.target.value, page: 1 });
  };

  return (
    <div className="space-y-8 p-4 max-w-7xl mx-auto">
      <div className="flex flex-col md:flex-row justify-between items-center gap-6 mt-4">
        <div>
          <h1 className="text-4xl font-black text-white tracking-tight uppercase">Transactions</h1>
          <p className="text-slate-500 font-bold text-xs uppercase tracking-widest mt-1">Full Ledger History</p>
        </div>
        {isAdmin && (
          <button 
            onClick={() => setIsModalOpen(true)}
            className="finance-btn-primary finance-btn !px-8 !py-4 text-xs font-black uppercase tracking-widest group shadow-xl"
          >
            <span className="text-lg leading-none">+</span> Add New Record
          </button>
        )}
      </div>

      {/* Filters */}
      <div className="glass-card p-6 grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-6 border-slate-700/30">
        <div className="space-y-2">
          <label className="block text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] px-1">Filter Type</label>
          <select name="type" className="finance-input text-xs font-bold" value={filters.type} onChange={handleFilterChange}>
            <option value="">All Transactions</option>
            <option value="income">Income Only</option>
            <option value="expense">Expense Only</option>
          </select>
        </div>
        <div className="space-y-2">
          <label className="block text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] px-1">Category Search</label>
          <input 
            name="category" type="text" className="finance-input text-xs font-bold" 
            placeholder="Search categories..." value={filters.category} onChange={handleFilterChange} 
          />
        </div>
        <div className="space-y-2">
          <label className="block text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] px-1">Start Date</label>
          <input name="date_from" type="date" className="finance-input text-xs font-bold" value={filters.date_from} onChange={handleFilterChange} />
        </div>
        <div className="space-y-2">
          <label className="block text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] px-1">End Date</label>
          <input name="date_to" type="date" className="finance-input text-xs font-bold" value={filters.date_to} onChange={handleFilterChange} />
        </div>
        <div className="flex items-end">
          <button 
            onClick={() => setFilters({ page: 1, page_size: 10, type: "", category: "", date_from: "", date_to: "" })}
            className="finance-btn finance-btn-ghost w-full text-[10px] font-black uppercase tracking-widest border-slate-700/50 hover:bg-slate-800"
          >
            Reset Filters
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="glass-card overflow-hidden border-slate-700/30">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr>
                <th className="finance-table-header">Timestamp</th>
                <th className="finance-table-header">Category & Type</th>
                <th className="finance-table-header">Notes</th>
                <th className="finance-table-header text-right">Amount</th>
                {isAdmin && <th className="finance-table-header text-center">Control</th>}
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan="5" className="px-6 py-16 text-center text-slate-600 font-bold uppercase tracking-widest animate-pulse">Synchronizing Data...</td></tr>
              ) : data.items.length === 0 ? (
                <tr><td colSpan="5" className="px-6 py-16 text-center text-slate-600 font-bold uppercase tracking-widest italic opacity-50">No matching records found.</td></tr>
              ) : data.items.map((record) => (
                <tr key={record.id} className="finance-table-row">
                  <td className="px-6 py-5 text-slate-400 font-bold text-xs">{record.date}</td>
                  <td className="px-6 py-5">
                    <div className="font-black text-white tracking-tight">{record.category}</div>
                    <div className={`mt-1`}>
                      <span className={`inline-block px-1.5 py-0.5 rounded text-[9px] font-black uppercase tracking-widest ${
                        record.type === 'income' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-rose-500/10 text-rose-400'
                      }`}>
                        {record.type}
                      </span>
                    </div>
                  </td>
                  <td className="px-6 py-5 text-slate-500 text-xs font-medium max-w-xs truncate">{record.notes || '-'}</td>
                  <td className={`px-6 py-5 text-right font-black tracking-tighter text-lg ${
                    record.type === 'income' ? 'text-emerald-400' : 'text-rose-400'
                  }`}>
                    {record.type === 'income' ? '+' : '-'}${Number(record.amount).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                  </td>
                  {isAdmin && (
                    <td className="px-6 py-5 text-center">
                      <button 
                        onClick={() => handleDelete(record.id)}
                        className="text-rose-500/60 hover:text-rose-400 p-2.5 rounded-xl hover:bg-rose-500/10 text-[10px] font-black uppercase tracking-tighter transition-all italic underline decoration-transparent hover:decoration-inherit"
                      >
                        Delete
                      </button>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="flex flex-col sm:flex-row justify-between items-center p-6 bg-slate-950/30 border-t border-slate-800/50 gap-4">
          <p className="text-slate-500 text-[10px] font-black uppercase tracking-[0.2em]">
            Entry count: <span className="text-white">{data.items.length}</span> / {data.total}
          </p>
          <div className="flex items-center space-x-1">
            <button 
              disabled={filters.page === 1}
              onClick={() => setFilters({...filters, page: filters.page - 1})}
              className="finance-btn finance-btn-ghost !px-3 !py-1 text-[10px] font-black uppercase tracking-tighter border-slate-800 disabled:opacity-20"
            >
              PREV
            </button>
            <div className="flex items-center px-6 font-black text-indigo-400 text-xs tracking-widest tabular-nums italic">
              PAGE {filters.page} <span className="mx-2 text-slate-700">/</span> {data.total_pages}
            </div>
            <button 
              disabled={filters.page >= data.total_pages}
              onClick={() => setFilters({...filters, page: filters.page + 1})}
              className="finance-btn finance-btn-ghost !px-3 !py-1 text-[10px] font-black uppercase tracking-tighter border-slate-800 disabled:opacity-20"
            >
              NEXT
            </button>
          </div>
        </div>
      </div>

      <RecordModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        onSave={fetchRecords} 
      />
    </div>
  );
};

export default Records;
