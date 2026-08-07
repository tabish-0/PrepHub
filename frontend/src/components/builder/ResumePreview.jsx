import { useRef, useState } from "react";
import html2pdf from "html2pdf.js";

const ResumePreview = ({ resume }) => {
  const previewRef = useRef(null);
  const [downloading, setDownloading] = useState(false);

  const handleDownload = () => {
    setDownloading(true);
    const element = previewRef.current;

    const opt = {
      margin: 0,
      filename: `${resume.fullName?.replace(/\s+/g, "_") || "resume"}.pdf`,
      image: { type: "jpeg", quality: 0.98 },
      html2canvas: { scale: 2, useCORS: true },
      jsPDF: { unit: "in", format: "letter", orientation: "portrait" },
    };

    html2pdf()
      .set(opt)
      .from(element)
      .save()
      .finally(() => setDownloading(false));
  };

  return (
    <div>
      <div className="flex justify-end mb-4">
        <button
          onClick={handleDownload}
          disabled={downloading}
          className="px-5 py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-sm transition disabled:opacity-50"
        >
          {downloading ? "Preparing PDF..." : "⬇ Download as PDF"}
        </button>
      </div>

      <div className="overflow-x-auto">
        <div
          ref={previewRef}
          className="bg-white text-slate-900 shadow-2xl mx-auto"
          style={{ width: "8.5in", minHeight: "11in", padding: "0.6in" }}
        >
          <div className="text-center pb-3 mb-4 border-b-2 border-slate-800">
            <h1 className="text-[22px] font-bold tracking-tight leading-tight">
              {resume.fullName}
            </h1>
            <p className="text-slate-600 text-[13px] mt-0.5">
              {resume.targetRole}
            </p>
            {resume.contactLine && (
              <p className="text-slate-500 text-[11px] mt-1">
                {resume.contactLine}
              </p>
            )}
          </div>

          {resume.summary && (
            <Section title="Summary">
              <p className="text-[12px] text-slate-800 leading-snug">
                {resume.summary}
              </p>
            </Section>
          )}

          {resume.experience?.length > 0 && (
            <Section title="Experience">
              <div className="space-y-2.5">
                {resume.experience.map((e, i) => (
                  <div key={i} style={{ breakInside: "avoid" }}>
                    <div className="flex justify-between items-baseline">
                      <p className="text-[12.5px] font-bold text-slate-900">
                        {e.role}
                        {e.company && ` — ${e.company}`}
                      </p>
                      {e.duration && (
                        <p className="text-[11px] text-slate-500 shrink-0 ml-2">
                          {e.duration}
                        </p>
                      )}
                    </div>
                    <ul className="mt-0.5 space-y-0.5">
                      {e.bullets.map((b, j) => (
                        <li key={j} className="text-[11.5px] text-slate-800 leading-snug flex gap-1.5">
                          <span className="text-slate-400 mt-0.5">•</span>
                          <span>{b}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </Section>
          )}

          {resume.projects?.length > 0 && (
            <Section title="Projects">
              <div className="space-y-2.5">
                {resume.projects.map((p, i) => (
                  <div key={i} style={{ breakInside: "avoid" }}>
                    <p className="text-[12.5px] font-bold text-slate-900">
                      {p.name}
                    </p>
                    <ul className="mt-0.5 space-y-0.5">
                      {p.bullets.map((b, j) => (
                        <li key={j} className="text-[11.5px] text-slate-800 leading-snug flex gap-1.5">
                          <span className="text-slate-400 mt-0.5">•</span>
                          <span>{b}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </Section>
          )}

          {resume.skillsFormatted && (
            <Section title="Technical Skills">
              <p className="text-[11.5px] text-slate-800 leading-snug">
                {resume.skillsFormatted}
              </p>
            </Section>
          )}

          {resume.achievements?.length > 0 && (
            <Section title="Achievements">
              <ul className="space-y-0.5">
                {resume.achievements.map((a, i) => (
                  <li key={i} className="text-[11.5px] text-slate-800 leading-snug flex gap-1.5">
                    <span className="text-slate-400 mt-0.5">•</span>
                    <span>{a}</span>
                  </li>
                ))}
              </ul>
            </Section>
          )}

          {resume.educationFormatted && (
            <Section title="Education" last>
              <p className="text-[11.5px] text-slate-800 whitespace-pre-line leading-snug">
                {resume.educationFormatted}
              </p>
            </Section>
          )}
        </div>
      </div>
    </div>
  );
};

const Section = ({ title, children, last }) => (
  <div className={last ? "" : "mb-4"} style={{ breakInside: "avoid" }}>
    <h2 className="text-[11px] font-bold uppercase tracking-wider text-slate-900 border-b border-slate-300 pb-0.5 mb-1.5">
      {title}
    </h2>
    {children}
  </div>
);

export default ResumePreview;