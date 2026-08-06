const Section = ({ title, color, children }) => (
  <div className="space-y-2">
    <h3 className={`font-semibold text-sm ${color}`}>{title}</h3>
    {children}
  </div>
);

const ImprovementResult = ({ result }) => {
  return (
    <div className="w-full bg-slate-800 rounded-2xl shadow-xl p-8 space-y-6">
      <h2 className="text-xl font-bold text-white text-center">
        AI-Rewritten Resume Content
      </h2>
      <p className="text-slate-500 text-xs text-center">
        Copy what you like directly into your resume — nothing is saved automatically.
      </p>

      <Section title="Improved Summary" color="text-cyan-400">
        <p className="bg-slate-700/50 rounded-lg p-4 text-slate-200 text-sm leading-relaxed">
          {result.improvedSummary}
        </p>
      </Section>

      {result.projects?.length > 0 && (
        <Section title="Improved Project Bullets" color="text-purple-400">
          <div className="space-y-3">
            {result.projects.map((p, i) => (
              <div key={i} className="bg-slate-700/50 rounded-lg p-4">
                <p className="text-white text-sm font-semibold mb-2">
                  {p.projectName}
                </p>
                <ul className="space-y-1.5">
                  {p.improvedBullets.map((b, j) => (
                    <li key={j} className="text-slate-300 text-sm flex gap-2">
                      <span className="text-purple-400">•</span>
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </Section>
      )}

      {result.experience?.length > 0 && (
        <Section title="Improved Experience Bullets" color="text-indigo-400">
          <div className="space-y-3">
            {result.experience.map((e, i) => (
              <div key={i} className="bg-slate-700/50 rounded-lg p-4">
                <p className="text-white text-sm font-semibold mb-2">
                  {e.companyOrRole}
                </p>
                <ul className="space-y-1.5">
                  {e.improvedBullets.map((b, j) => (
                    <li key={j} className="text-slate-300 text-sm flex gap-2">
                      <span className="text-indigo-400">•</span>
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </Section>
      )}

      <Section title="Improved Skills Section" color="text-emerald-400">
        <p className="bg-slate-700/50 rounded-lg p-4 text-slate-200 text-sm leading-relaxed">
          {result.improvedSkillsSection}
        </p>
      </Section>
    </div>
  );
};

export default ImprovementResult;