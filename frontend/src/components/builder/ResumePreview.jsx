const ResumePreview = ({ resume }) => {
  const handlePrint = () => window.print();

  return (
    <div>
      <div className="flex justify-end mb-4 print:hidden">
        <button
          onClick={handlePrint}
          className="px-5 py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-sm transition"
        >
          Print / Save as PDF
        </button>
      </div>

      <div
        id="resume-preview"
        className="bg-white text-slate-900 rounded-2xl shadow-2xl p-10 max-w-[800px] mx-auto print:shadow-none print:rounded-none print:p-0 print:max-w-full"
      >
        <div className="text-center border-b border-slate-300 pb-4 mb-5">
          <h1 className="text-2xl font-bold tracking-tight">{resume.fullName}</h1>
          <p className="text-slate-600 text-sm mt-1">{resume.targetRole}</p>
          {resume.contactLine && (
            <p className="text-slate-500 text-xs mt-1">{resume.contactLine}</p>
          )}
        </div>

        {resume.summary && (
          <section className="mb-5">
            <h2 className="text-xs font-bold uppercase tracking-wide text-slate-700 border-b border-slate-200 pb-1 mb-2">
              Summary
            </h2>
            <p className="text-sm text-slate-800 leading-relaxed">
              {resume.summary}
            </p>
          </section>
        )}

        {resume.skillsFormatted && (
          <section className="mb-5">
            <h2 className="text-xs font-bold uppercase tracking-wide text-slate-700 border-b border-slate-200 pb-1 mb-2">
              Skills
            </h2>
            <p className="text-sm text-slate-800">{resume.skillsFormatted}</p>
          </section>
        )}

        {resume.experience?.length > 0 && (
          <section className="mb-5">
            <h2 className="text-xs font-bold uppercase tracking-wide text-slate-700 border-b border-slate-200 pb-1 mb-2">
              Experience
            </h2>
            <div className="space-y-3">
              {resume.experience.map((e, i) => (
                <div key={i}>
                  <div className="flex justify-between items-baseline">
                    <p className="text-sm font-semibold text-slate-900">
                      {e.role} {e.company && `— ${e.company}`}
                    </p>
                    {e.duration && (
                      <p className="text-xs text-slate-500">{e.duration}</p>
                    )}
                  </div>
                  <ul className="list-disc list-inside mt-1 space-y-0.5">
                    {e.bullets.map((b, j) => (
                      <li key={j} className="text-sm text-slate-800">
                        {b}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </section>
        )}

        {resume.projects?.length > 0 && (
          <section className="mb-5">
            <h2 className="text-xs font-bold uppercase tracking-wide text-slate-700 border-b border-slate-200 pb-1 mb-2">
              Projects
            </h2>
            <div className="space-y-3">
              {resume.projects.map((p, i) => (
                <div key={i}>
                  <p className="text-sm font-semibold text-slate-900">{p.name}</p>
                  <ul className="list-disc list-inside mt-1 space-y-0.5">
                    {p.bullets.map((b, j) => (
                      <li key={j} className="text-sm text-slate-800">
                        {b}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </section>
        )}

        {resume.educationFormatted && (
          <section className="mb-5">
            <h2 className="text-xs font-bold uppercase tracking-wide text-slate-700 border-b border-slate-200 pb-1 mb-2">
              Education
            </h2>
            <p className="text-sm text-slate-800 whitespace-pre-line">
              {resume.educationFormatted}
            </p>
          </section>
        )}

        {resume.achievements?.length > 0 && (
          <section>
            <h2 className="text-xs font-bold uppercase tracking-wide text-slate-700 border-b border-slate-200 pb-1 mb-2">
              Achievements
            </h2>
            <ul className="list-disc list-inside space-y-0.5">
              {resume.achievements.map((a, i) => (
                <li key={i} className="text-sm text-slate-800">
                  {a}
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </div>
  );
};

export default ResumePreview;