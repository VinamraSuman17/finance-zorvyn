const StatsCard = ({ label, value, type = 'balance', icon, isCurrency = true }) => {
  const typeStyles = {
    income: {
      border: 'border-emerald-500/20',
      text: 'text-emerald-400',
      bg: 'bg-emerald-500/5',
      iconBg: 'bg-emerald-500/10',
      glow: 'shadow-emerald-500/5'
    },
    expense: {
      border: 'border-rose-500/20',
      text: 'text-rose-400',
      bg: 'bg-rose-500/5',
      iconBg: 'bg-rose-500/10',
      glow: 'shadow-rose-500/5'
    },
    balance: {
      border: 'border-indigo-500/20',
      text: 'text-indigo-400',
      bg: 'bg-indigo-500/5',
      iconBg: 'bg-indigo-500/10',
      glow: 'shadow-indigo-500/5'
    },
  };

  const style = typeStyles[type];

  return (
    <div className={`glass-card glass-card-hover p-7 border-l-4 ${style.border} ${style.glow}`}>
      <div className="flex justify-between items-start">
        <div className="space-y-2">
          <p className="text-slate-500 text-[10px] uppercase font-black tracking-[0.2em]">{label}</p>
          <div className="flex items-baseline gap-1.5">
            {isCurrency && <span className={`text-xl font-black ${style.text}`}>$</span>}
            <p className="text-4xl font-black text-white tracking-tighter">
              {Number(value).toLocaleString(undefined, { 
                minimumFractionDigits: isCurrency ? 2 : 0, 
                maximumFractionDigits: isCurrency ? 2 : 0 
              })}
            </p>
          </div>
        </div>
        <div className={`p-4 rounded-2xl ${style.iconBg} text-white backdrop-blur-md border border-white/5`}>
          {icon || (
            <div className="w-5 h-5 opacity-80 flex items-center justify-center font-black">
              {type === 'income' ? '↑' : type === 'expense' ? '↓' : '±'}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default StatsCard;
