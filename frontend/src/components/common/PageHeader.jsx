const PageHeader = ({ eyebrow, title, description, icon, accent = "cyan", stat }) => {
  const accentMap = {
    cyan: "from-cyan-500/20 via-cyan-500/5 to-transparent border-cyan-500/20",
    purple: "from-purple-500/20 via-purple-500/5 to-transparent border-purple-500/20",
    emerald: "from-emerald-500/20 via-emerald-500/5 to-transparent border-emerald-500/20",
    pink: "from-pink-500/20 via-pink-500/5 to-transparent border-pink-500/20",
    indigo: "from-indigo-500/20 via-indigo-500/5 to-transparent border-indigo-500/20",
  };
  const textAccent = {
    cyan: "text-cyan-400",
    purple: "text-purple-400",
    emerald: "text-emerald-400",
    pink: "text-pink-400",
    indigo: "text-indigo-400",
  };

  return (
    <div
      className={`relative overflow-hidden rounded-2xl border bg-gradient-to-br ${accentMap[accent]} p-6 sm:p-8 mb-6`}
    >
      <div className="relative z-10 flex items-start justify-between gap-6 flex-wrap">
        <div className="max-w-xl">
          <p className={`font-mono text-xs mb-2 ${textAccent[accent]}`}>
            // {eyebrow}
          </p>
          <div className="flex items-center gap-3 mb-2">
            {icon && <span className="text-3xl leading-none">{icon}</span>}
            <h1 className="text-2xl sm:text-3xl font-bold text-white font-mono">
              {title}
            </h1>
          </div>
          {description && (
            <p className="text-slate-400 text-sm leading-relaxed">
              {description}
            </p>
          )}
        </div>

        {stat && (
          <div className="text-right shrink-0">
            <p className={`text-4xl font-bold font-mono ${textAccent[accent]}`}>
              {stat.value}
            </p>
            <p className="text-slate-500 text-xs mt-1">{stat.label}</p>
          </div>
        )}
      </div>

      {/* decorative background glyph */}
      <div className="absolute -right-4 -bottom-6 text-[7rem] font-mono opacity-[0.04] text-white select-none pointer-events-none">
        {icon}
      </div>
    </div>
  );
};

export default PageHeader;