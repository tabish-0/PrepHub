import { useEffect, useState } from "react";
import ResumeUpload from "../components/resume/ResumeUpload";
import Layout from "../components/common/Layout";
import PageHeader from "../components/common/PageHeader";
import IconTile from "../components/common/IconTile";
import { getMyResumesApi } from "../api/resumeApi";

const tips = [
  { icon: "📏", title: "Keep it to one page", text: "Recruiters spend seconds on first pass — dense, focused resumes read faster." },
  { icon: "📄", title: "Use a real PDF, not a scan", text: "Text-based PDFs let our AI actually read your content — scanned images can't be parsed." },
  { icon: "🔄", title: "Update before big applications", text: "Upload a fresh version before analyzing against a new job description." },
];

const ResumeUploadPage = () => {
  const [count, setCount] = useState(null);

  useEffect(() => {
    getMyResumesApi()
      .then((res) => setCount(res.data.length))
      .catch(() => setCount(0));
  }, []);

  return (
    <Layout>
      <div className="max-w-5xl mx-auto">
        <PageHeader
          eyebrow="resume storage"
          icon="📄"
          title="Upload Your Resume"
          description="Store one or more versions — every other feature (Analyzer, AI Review, Interview, Chat) reads directly from what you upload here."
          accent="emerald"
          stat={count !== null ? { value: count, label: "resumes stored" } : null}
        />

        <div className="grid lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <ResumeUpload onCountChange={setCount} />
          </div>

          <div className="space-y-4">
            <div className="bg-slate-800 rounded-2xl p-5 border border-slate-700/50">
              <h3 className="text-slate-300 font-semibold text-sm mb-4">
                Tips for a strong upload
              </h3>
              <div className="space-y-4">
                {tips.map((t) => (
                  <IconTile key={t.title} {...t} accent="emerald" />
                ))}
              </div>
            </div>

            <div className="bg-gradient-to-br from-cyan-500/10 to-transparent border border-cyan-500/30 rounded-2xl p-5">
              <p className="text-cyan-400 text-xs font-semibold mb-2 font-mono">
                → WHAT HAPPENS NEXT
              </p>
              <div className="space-y-2 text-sm">
                <a href="/review" className="flex items-center gap-2 text-slate-300 hover:text-cyan-400 transition">
                  <span>★</span> Get an AI score breakdown
                </a>
                <a href="/interview" className="flex items-center gap-2 text-slate-300 hover:text-cyan-400 transition">
                  <span>◆</span> Practice with resume-based questions
                </a>
                <a href="/chat" className="flex items-center gap-2 text-slate-300 hover:text-cyan-400 transition">
                  <span>💬</span> Ask AI what to improve
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default ResumeUploadPage;