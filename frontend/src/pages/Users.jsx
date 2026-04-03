import { useEffect, useState } from "react";
import client from "../api/client";
import { useAuth } from "../context/AuthContext";

const Users = () => {
  const { user: currentUser } = useAuth();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const { data } = await client.get("/users/");
      setUsers(data);
    } catch (err) {
      setError("Failed to fetch users");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleUpdate = async (id, field, value) => {
    try {
      await client.patch(`/users/${id}`, { [field]: value });
      fetchUsers();
    } catch (err) {
      const msg = err.response?.data?.detail || "Failed to update user";
      alert(msg);
    }
  };

  const handleDelete = async (id) => {
    if (id === currentUser.id) return alert("You cannot delete your own account");
    if (!window.confirm("Are you sure you want to delete this user?")) return;
    
    try {
      await client.delete(`/users/${id}`);
      fetchUsers();
    } catch (err) {
      alert(err.response?.data?.detail || "Failed to delete user");
    }
  };

  if (loading) return <div>Loading...</div>;

  return (
    <div className="space-y-8 p-4 max-w-7xl mx-auto">
      <div className="mt-4">
        <h1 className="text-4xl font-black text-white tracking-tight uppercase">User Access</h1>
        <p className="text-slate-500 font-bold text-xs uppercase tracking-widest mt-1">Personnel & Permissions Control</p>
      </div>

      <div className="glass-card overflow-hidden border-slate-700/30">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr>
                <th className="finance-table-header">Identity</th>
                <th className="finance-table-header">Security Role</th>
                <th className="finance-table-header text-center">Connectivity</th>
                <th className="finance-table-header text-right">Termination</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id} className="finance-table-row">
                  <td className="px-6 py-5">
                    <div className="font-black text-white tracking-tight">{u.full_name}</div>
                    <div className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">{u.email}</div>
                  </td>
                  <td className="px-6 py-5">
                    <select 
                      className="finance-input !py-1.5 !px-3 text-[10px] font-black uppercase tracking-widest bg-slate-950/40 border-slate-800"
                      value={u.role}
                      onChange={(e) => handleUpdate(u.id, 'role', e.target.value)}
                    >
                      <option value="viewer">VIEWER</option>
                      <option value="analyst">ANALYST</option>
                      <option value="admin">ADMIN</option>
                    </select>
                  </td>
                  <td className="px-6 py-5 text-center">
                    <button 
                      onClick={() => handleUpdate(u.id, 'is_active', !u.is_active)}
                      className={`finance-badge font-black italic tracking-widest ${
                        u.is_active ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-rose-500/10 text-rose-500 border border-rose-500/20'
                      }`}
                    >
                      {u.is_active ? 'ONLINE' : 'LOCKED'}
                    </button>
                  </td>
                  <td className="px-6 py-5 text-right">
                    <button 
                      onClick={() => handleDelete(u.id)}
                      disabled={u.id === currentUser.id}
                      className="text-rose-500/60 hover:text-rose-400 p-2.5 rounded-xl hover:bg-rose-500/10 text-[10px] font-black uppercase tracking-tighter transition-all italic underline decoration-transparent hover:decoration-inherit disabled:opacity-10"
                    >
                      De-provision
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Users;
