const categories = [
  { key: "skills", label: "Skills" },
  { key: "projects", label: "Projects" },
  { key: "experience", label: "Experience" },
  { key: "formatting", label: "Formatting" },
  { key: "education", label: "Education" },
  { key: "grammar", label: "Grammar" },
];

const barColor = (pct) => {
  if (pct >= 75) return "bg-emerald-500";
  if (pct >= 45) return "bg-yellow-500";
  return "bg-red-500";
};

const ScoreBreakdown = ({ result }) => {
  const scoreColor =
    result.totalScore >= 75
      ? "text-emerald-400"
      : result.totalScore >= 45
      ? "text-yellow-400"
      : "text-red-400";

  return (
    <div className="w-full bg-slate-800 rounded-2xl shadow-xl p-8 space-y-6">
      <div className="text-center space-y-1">
        <p className="text-slate-400 text-sm">AI Resume Score</p>
        <p className={`text-5xl font-bold ${scoreColor}`}>
          {result.totalScore}
          <span className="text-2xl text-slate-500">/100</span>
        </p>
      </div>

      <div className="space-y-4">
        {categories.map(({ key, label }) => {
          const cat = result[key];
          const pct = cat.max > 0 ? (cat.score / cat.max) * 100 : 0;
          return (
            <div key={key}>
              <div className="flex items-center justify-between text-sm mb-1">
                <span className="text-slate-300 font-medium">{label}</span>
                <span className="text-slate-400">
                  {cat.score}/{cat.max}
                </span>
              </div>
              <div className="w-full bg-slate-700 rounded-full h-2">
                <div
                  className={`h-2 rounded-full transition-all duration-500 ${barColor(pct)}`}
                  style={{ width: `${Math.min(pct, 100)}%` }}
                />
              </div>
              {cat.comment && (
                <p className="text-slate-500 text-xs mt-1">{cat.comment}</p>
              )}
            </div>
          );
        })}
      </div>

      {result.missingSkills?.length > 0 && (
        <div>
          <h3 className="text-red-400 font-semibold text-sm mb-2">
            Missing Skills
          </h3>
          <div className="flex flex-wrap gap-2">
            {result.missingSkills.map((s) => (
              <span
                key={s}
                className="bg-red-500/10 border border-red-500 text-red-400 text-xs px-3 py-1 rounded-full"
              >
                {s}
              </span>
            ))}
          </div>
        </div>
      )}

      {result.suggestions?.length > 0 && (
        <div>
          <h3 className="text-cyan-400 font-semibold text-sm mb-2">
            Suggestions
          </h3>
          <ul className="space-y-2">
            {result.suggestions.map((s, i) => (
              <li
                key={i}
                className="flex items-start gap-2 text-slate-300 text-sm"
              >
                <span className="text-cyan-400 mt-0.5">✓</span>
                <span>{s}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};

export default ScoreBreakdown;