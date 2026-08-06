import { useState, useEffect } from "react";
import { getMyResumesApi } from "../api/resumeApi";
import { improveResumeApi } from "../api/improveApi";
import ImprovementResult from "../components/improve/ImprovementResult";
import Layout from "../components/common/Layout";
import PageHeader from "../components/common/PageHeader";
import IconTile from "../components/common/IconTile";
import Skeleton from "../components/common/Skeleton";
import { notifyError } from "../utils/toast";

const tips = [
  {
    icon: "🔒",
    title: "Grounded, not invented",
    text: "AI rewrites your real projects and experience — it never adds facts, numbers, or claims that aren't already implied by your original resume.",
  },
  {
    icon: "⚡",
    title: "Stronger verbs, real outcomes",
    text: "Bullets get rewritten to lead with impact — \"Built and deployed\" instead of \"Was responsible for\".",
  },
  {
    icon: "📋",
    title: "Copy what you like",
    text: "Nothing is saved automatically — pick and choose which rewritten lines to bring into your actual resume file.",
  },
];

const ResumeImprove = () => {
  const [resumes, setResumes] = useState([]);
  const [selectedResumeId, setSelectedResumeId] = useState("");
  const [fetching, setFetching] = useState(true);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  useEffect(() => {
    const fetchResumes = async () => {
      try {
        const res = await getMyResumesApi();
        setResumes(res.data);
        if (res.data.length > 0) setSelectedResumeId(res.data[0].id);
      } catch (err) {
        // handled by empty state below
      } finally {
        setFetching(false);
      }
    };
    fetchResumes();
  }, []);

  const handleImprove = async () => {
    if (!selectedResumeId) {
      notifyError("Please select a resume first.");
      return;
    }
    setLoading(true);
    setResult(null);
    try {
      const res = await improveResumeApi(selectedResumeId);
      setResult(res.data);
    } catch (err) {
      notifyError("Failed to improve resume. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout>
      <div className="max-w-5xl mx-auto">
        <PageHeader
          eyebrow="ai resume rewriter"
          icon="✎"
          title="Improve My Resume"
          description="AI rewrites your summary, project bullets, experience bullets, and skills section — grounded in your real content, not generic templates."
          accent="pink"
          stat={
            result
              ? { value: (result.projects?.length || 0) + (result.experience?.length || 0), label: "sections rewritten" }
              : null
          }
        />

        <div className="grid lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            {fetching ? (
              <Skeleton className="h-40 w-full" />
            ) : resumes.length === 0 ? (
              <div className="bg-slate-800 rounded-2xl p-10 text-center space-y-3 border border-slate-700/50">
                <p className="text-slate-300 font-medium">No resume uploaded yet</p>
                <a
                  href="/resume"
                  className="inline-block mt-2 px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-semibold transition"
                >
                  Upload Resume
                </a>
              </div>
            ) : (
              <div className="bg-slate-800 rounded-2xl shadow-xl p-6 sm:p-8 space-y-5 border border-slate-700/50">
                <div>
                  <label className="block text-sm text-slate-300 mb-1">
                    Select Resume
                  </label>
                  <select
                    value={selectedResumeId}
                    onChange={(e) => setSelectedResumeId(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-lg bg-slate-700 text-white outline-none focus:ring-2 focus:ring-pink-500"
                  >
                    {resumes.map((r) => (
                      <option key={r.id} value={r.id}>
                        {r.fileName}
                      </option>
                    ))}
                  </select>
                </div>

                <button
                  onClick={handleImprove}
                  disabled={loading}
                  className="w-full py-2.5 rounded-lg bg-pink-600 hover:bg-pink-500 text-white font-semibold transition disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {loading
                    ? "Rewriting with AI... (may take a moment)"
                    : "Improve My Resume"}
                </button>
              </div>
            )}

            {result && <ImprovementResult result={result} />}
          </div>

          <div className="space-y-4">
            <div className="bg-slate-800 rounded-2xl p-5 border border-slate-700/50">
              <h3 className="text-slate-300 font-semibold text-sm mb-4">
                What to expect
              </h3>
              <div className="space-y-4">
                {tips.map((t) => (
                  <IconTile key={t.title} {...t} accent="pink" />
                ))}
              </div>
            </div>

            <div className="bg-gradient-to-br from-pink-500/10 to-transparent border border-pink-500/30 rounded-2xl p-5">
              <p className="text-pink-400 text-xs font-semibold mb-2 font-mono">
                → BEFORE & AFTER
              </p>
              <p className="text-slate-300 text-sm">
                Not sure what needs work first? Run{" "}
                <a href="/review" className="text-pink-400 hover:underline">
                  AI Review
                </a>{" "}
                to see your weakest category, then come back here to fix it.
              </p>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default ResumeImprove;