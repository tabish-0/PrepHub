const ATSScoreCard = ({ result }) => {
  const { matchPercentage, matchedKeywords, missingKeywords } = result;

  const getScoreColor = () => {
    if (matchPercentage >= 70) return "text-emerald-400";
    if (matchPercentage >= 40) return "text-yellow-400";
    return "text-red-400";
  };

  const getBarColor = () => {
    if (matchPercentage >= 70) return "bg-emerald-500";
    if (matchPercentage >= 40) return "bg-yellow-500";
    return "bg-red-500";
  };

  return (
    <div className="w-full bg-slate-800 rounded-2xl shadow-xl p-8 space-y-6">
      <div className="text-center space-y-2">
        <p className="text-slate-400 text-sm">ATS Match Score</p>
        <p className={`text-5xl font-bold ${getScoreColor()}`}>
          {matchPercentage}%
        </p>
        <div className="w-full bg-slate-700 rounded-full h-3 mt-3">
          <div
            className={`h-3 rounded-full transition-all duration-500 ${getBarColor()}`}
            style={{ width: `${Math.min(matchPercentage, 100)}%` }}
          />
        </div>
      </div>

      <div>
        <h3 className="text-emerald-400 font-semibold text-sm mb-2">
          Matched Keywords ({matchedKeywords.length})
        </h3>
        <div className="flex flex-wrap gap-2">
          {matchedKeywords.length === 0 ? (
            <p className="text-slate-500 text-sm">No keywords matched.</p>
          ) : (
            matchedKeywords.map((kw) => (
              <span
                key={kw}
                className="bg-emerald-500/10 border border-emerald-500 text-emerald-400 text-xs px-3 py-1 rounded-full"
              >
                {kw}
              </span>
            ))
          )}
        </div>
      </div>

      <div>
        <h3 className="text-red-400 font-semibold text-sm mb-2">
          Missing Keywords ({missingKeywords.length})
        </h3>
        <div className="flex flex-wrap gap-2">
          {missingKeywords.length === 0 ? (
            <p className="text-slate-500 text-sm">
              Great! No missing keywords.
            </p>
          ) : (
            missingKeywords.map((kw) => (
              <span
                key={kw}
                className="bg-red-500/10 border border-red-500 text-red-400 text-xs px-3 py-1 rounded-full"
              >
                {kw}
              </span>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default ATSScoreCard;