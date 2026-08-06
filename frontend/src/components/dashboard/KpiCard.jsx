const KpiCard = ({ label, value, accent, icon }) => (
  <div className="bg-slate-800 rounded-xl p-5 border border-slate-700/50">
    <div className="flex items-center justify-between mb-2">
      <p className="text-slate-500 text-xs font-medium uppercase tracking-wide">
        {label}
      </p>
      <span className={`text-lg ${accent}`}>{icon}</span>
    </div>
    <p className={`text-3xl font-bold font-mono ${accent}`}>{value}</p>
  </div>
);

export default KpiCard;