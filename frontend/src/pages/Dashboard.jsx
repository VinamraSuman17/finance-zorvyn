import { useEffect, useState } from "react";
import client from "../api/client";
import { useAuth } from "../context/AuthContext";
import StatsCard from "../components/StatsCard";
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  PieChart, Pie, Cell, Sector
} from 'recharts';

const COLORS = ['#4f46e5', '#10b981', '#f43f5e', '#fbbf24', '#8b5cf6', '#ec4899'];

const renderActiveShape = (props) => {
  const RADIAN = Math.PI / 180;
  const { 
    cx, cy, midAngle, innerRadius, outerRadius, startAngle, endAngle, 
    fill, payload, percent, value 
  } = props;
  const sin = Math.sin(-RADIAN * midAngle);
  const cos = Math.cos(-RADIAN * midAngle);
  const sx = cx + (outerRadius + 10) * cos;
  const sy = cy + (outerRadius + 10) * sin;
  const mx = cx + (outerRadius + 20) * cos;
  const my = cy + (outerRadius + 20) * sin;
  const ex = mx + (cos >= 0 ? 1 : -1) * 22;
  const ey = my;
  const textAnchor = cos >= 0 ? 'start' : 'end';

  return (
    <g>
      <text x={cx} y={cy} dy={-10} textAnchor="middle" fill="#94a3b8" fontSize={10} fontWeight={900} className="uppercase tracking-[0.2em]">
        {payload.category}
      </text>
      <text x={cx} y={cy} dy={15} textAnchor="middle" fill="#fff" fontSize={14} fontWeight={900} className="tabular-nums">
        {`$${Number(value).toLocaleString()}`}
      </text>
      <Sector
        cx={cx}
        cy={cy}
        innerRadius={innerRadius}
        outerRadius={outerRadius + 5}
        startAngle={startAngle}
        endAngle={endAngle}
        fill={fill}
      />
      <Sector
        cx={cx}
        cy={cy}
        startAngle={startAngle}
        endAngle={endAngle}
        innerRadius={outerRadius + 8}
        outerRadius={outerRadius + 12}
        fill={fill}
        opacity={0.3}
      />
    </g>
  );
};

const Dashboard = () => {
  const { user, isAdmin, isAnalyst } = useAuth();
  const [summary, setSummary] = useState(null);
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [incomeActiveIndex, setIncomeActiveIndex] = useState(0);
  const [expenseActiveIndex, setExpenseActiveIndex] = useState(0);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const summaryRes = await client.get("/dashboard/summary");
        setSummary(summaryRes.data);
        
        if (isAdmin || isAnalyst) {
          const analyticsRes = await client.get("/dashboard/analytics");
          setAnalytics(analyticsRes.data);
        }
      } catch (err) {
        console.error("Dashboard data fetch failed", err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [isAdmin, isAnalyst]);

  if (loading) return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
    </div>
  );

  return (
    <div className="space-y-10 p-4 max-w-7xl mx-auto">
      <header className="flex flex-col md:flex-row md:justify-between md:items-end gap-4 mt-4">
        <div>
          <h1 className="text-5xl font-black text-white tracking-tighter uppercase italic">Ledger<span className="text-indigo-500">_</span></h1>
          <p className="text-slate-500 font-black text-[10px] uppercase tracking-[0.3em] mt-2">Financial Intelligence Systems</p>
        </div>
      </header>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatsCard label="Net Balance" value={summary?.net_balance} type="balance" />
        <StatsCard label="Total Income" value={summary?.total_income} type="income" />
        <StatsCard label="Total Expenses" value={summary?.total_expenses} type="expense" />
        <StatsCard label="Total Records" value={summary?.record_count} type="balance" isCurrency={false} />
      </div>

      {/* Analytics Charts (Analyst/Admin only) */}
      {(isAdmin || isAnalyst) && analytics && (
        <div className="space-y-8">
          {/* Monthly Trends */}
          <div className="glass-card p-8">
            <h2 className="text-xl font-black mb-8 tracking-tight text-white/90">Monthly Trends</h2>
            <div className="h-[400px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={analytics.monthly_trends}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                  <XAxis 
                    dataKey="month" 
                    stroke="#64748b" 
                    fontSize={11} 
                    fontWeight={700}
                    tickLine={false}
                    axisLine={false}
                    dy={10}
                  />
                  <YAxis 
                    stroke="#64748b" 
                    fontSize={11} 
                    fontWeight={700}
                    tickLine={false}
                    axisLine={false}
                  />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: 'rgba(15, 23, 42, 0.9)', 
                      backdropFilter: 'blur(12px)',
                      border: '1px solid rgba(51, 65, 85, 0.5)', 
                      borderRadius: '16px', 
                      color: '#f1f5f9',
                      padding: '12px'
                    }}
                    cursor={{ fill: 'rgba(51, 65, 85, 0.2)' }}
                    itemStyle={{ fontSize: '12px', fontWeight: 'bold' }}
                  />
                  <Legend 
                    verticalAlign="top" 
                    align="right" 
                    iconType="circle"
                    wrapperStyle={{ fontSize: '11px', fontWeight: 'bold', paddingBottom: '30px', textTransform: 'uppercase', letterSpacing: '0.05em' }} 
                  />
                  <Bar dataKey="income" name="Income" fill="#10b981" radius={[6, 6, 0, 0]} barSize={32} />
                  <Bar dataKey="expenses" name="Expenses" fill="#f43f5e" radius={[6, 6, 0, 0]} barSize={32} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Top Income Sources */}
            <div className="glass-card p-10 flex flex-col">
              <h2 className="text-[10px] font-black mb-10 tracking-[0.3em] text-emerald-500 uppercase">Revenue Origins</h2>
              <div className="h-[350px] w-full">
                {analytics.top_categories.filter(c => c.type === 'income' && Number(c.total) > 0).length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        activeIndex={incomeActiveIndex}
                        activeShape={renderActiveShape}
                        data={analytics.top_categories.filter(c => c.type === 'income' && Number(c.total) > 0).map(c => ({
                          ...c, total: Number(c.total)
                        }))}
                        cx="50%"
                        cy="50%"
                        innerRadius={85}
                        outerRadius={105}
                        dataKey="total"
                        nameKey="category"
                        stroke="none"
                        onMouseEnter={(_, index) => setIncomeActiveIndex(index)}
                        paddingAngle={5}
                      >
                        {analytics.top_categories.filter(c => c.type === 'income').map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={['#10b981', '#34d399', '#059669', '#10b981', '#6ee7b7'][index % 5]} />
                        ))}
                      </Pie>
                      <Legend 
                        verticalAlign="bottom" 
                        height={36}
                        formatter={(value) => <span className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-2">{value}</span>}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="flex h-full items-center justify-center text-slate-700 text-[10px] font-black uppercase tracking-widest italic opacity-50">Zero active streams</div>
                )}
              </div>
            </div>

            {/* Top Expense Categories */}
            <div className="glass-card p-10 flex flex-col">
              <h2 className="text-[10px] font-black mb-10 tracking-[0.3em] text-rose-500 uppercase">Capital Leakage</h2>
              <div className="h-[350px] w-full">
                {analytics.top_categories.filter(c => c.type === 'expense' && Number(c.total) > 0).length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        activeIndex={expenseActiveIndex}
                        activeShape={renderActiveShape}
                        data={analytics.top_categories.filter(c => c.type === 'expense' && Number(c.total) > 0).map(c => ({
                          ...c, total: Number(c.total)
                        }))}
                        cx="50%"
                        cy="50%"
                        innerRadius={85}
                        outerRadius={105}
                        dataKey="total"
                        nameKey="category"
                        stroke="none"
                        onMouseEnter={(_, index) => setExpenseActiveIndex(index)}
                        paddingAngle={5}
                      >
                        {analytics.top_categories.filter(c => c.type === 'expense').map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={['#f43f5e', '#e11d48', '#be123c', '#9f1239', '#881337'][index % 5]} />
                        ))}
                      </Pie>
                      <Legend 
                        verticalAlign="bottom" 
                        height={36}
                        formatter={(value) => <span className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-2">{value}</span>}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="flex h-full items-center justify-center text-slate-700 text-[10px] font-black uppercase tracking-widest italic opacity-50">Zero high-risk areas</div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Recent Records Table */}
      <div className="glass-card overflow-hidden border-white/5 shadow-2xl">
        <div className="px-10 py-8 border-b border-white/5 flex justify-between items-center bg-slate-950/20 backdrop-blur-md">
          <h2 className="text-[10px] font-black tracking-[0.3em] text-slate-500 uppercase">Recent Activity</h2>
          <button className="text-[10px] font-black uppercase tracking-widest text-indigo-500 hover:text-indigo-400 transition-colors italic underline decoration-transparent hover:decoration-indigo-500/50">Full History</button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr>
                <th className="finance-table-header">Date</th>
                <th className="finance-table-header">Category</th>
                <th className="finance-table-header">Type</th>
                <th className="finance-table-header text-right">Amount</th>
              </tr>
            </thead>
            <tbody>
              {(summary?.recent_records || []).map((record) => (
                <tr key={record.id} className="finance-table-row">
                  <td className="px-6 py-4 text-slate-400 font-medium">{record.date}</td>
                  <td className="px-6 py-4 font-bold text-white tracking-tight">{record.category}</td>
                  <td className="px-6 py-4">
                    <span className={`finance-badge ${
                      record.type === 'income' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                    }`}>
                      {record.type}
                    </span>
                  </td>
                  <td className={`px-6 py-4 text-right font-black tracking-tight ${
                    record.type === 'income' ? 'text-emerald-400' : 'text-rose-400'
                  }`}>
                    {record.type === 'income' ? '+' : '-'}${Number(record.amount).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                  </td>
                </tr>
              ))}
              {(!summary?.recent_records?.length) && (
                <tr>
                  <td colSpan="4" className="px-6 py-12 text-center text-slate-600 font-bold uppercase tracking-[0.2em]">No recent records found.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
