const IconTile = ({ icon, title, text, accent = "cyan" }) => {
  const bg = {
    cyan: "bg-cyan-500/10 text-cyan-400",
    purple: "bg-purple-500/10 text-purple-400",
    emerald: "bg-emerald-500/10 text-emerald-400",
    pink: "bg-pink-500/10 text-pink-400",
    indigo: "bg-indigo-500/10 text-indigo-400",
  };

  return (
    <div className="flex gap-3 group">
      <div
        className={`shrink-0 w-9 h-9 rounded-lg flex items-center justify-center text-base ${bg[accent]} transition-transform group-hover:scale-110`}
      >
        {icon}
      </div>
      <div>
        <p className="text-white text-sm font-medium">{title}</p>
        <p className="text-slate-500 text-xs mt-0.5 leading-relaxed">{text}</p>
      </div>
    </div>
  );
};

export default IconTile;