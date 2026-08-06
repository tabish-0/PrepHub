import { useState, useEffect } from "react";
import ResumeReviewForm from "../components/review/ResumeReviewForm";
import ScoreBreakdown from "../components/review/ScoreBreakdown";
import Layout from "../components/common/Layout";
import PageHeader from "../components/common/PageHeader";
import IconTile from "../components/common/IconTile";
import { getMyResumesApi } from "../api/resumeApi";

const categoryInfo = [
  { icon: "🛠️", title: "Skills (40 pts)", text: "Relevant technologies and tools you've listed" },
  { icon: "🚀", title: "Projects (20 pts)", text: "Depth and measurable impact of project descriptions" },
  { icon: "💼", title: "Experience (20 pts)", text: "Clarity and outcomes in your work history" },
  { icon: "📐", title: "Formatting (10 pts)", text: "Structure, length, and overall readability" },
  { icon: "🎓", title: "Education (10 pts)", text: "Relevance and clean presentation" },
  { icon: "✍️", title: "Grammar (10 pts)", text: "Clean, professional, error-free writing" },
];

const ResumeReview = () => {
  const [result, setResult] = useState(null);
  const [resumeCount, setResumeCount] = useState(null);

  useEffect(() => {
    getMyResumesApi()
      .then((res) => setResumeCount(res.data.length))
      .catch(() => setResumeCount(0));
  }, []);

  return (
    <Layout>
      <div className="max-w-5xl mx-auto">
        <PageHeader
          eyebrow="ai resume review"
          icon="★"
          title="AI Score Breakdown"
          description="A rubric-based evaluation across six categories, plus missing skills and concrete suggestions — read the way a real reviewer would read it."
          accent="cyan"
          stat={
            result
              ? { value: `${result.totalScore}/100`, label: "your score" }
              : resumeCount !== null
              ? { value: resumeCount, label: "resumes ready" }
              : null
          }
        />

        <div className="grid lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <ResumeReviewForm onResult={setResult} />
            {result && <ScoreBreakdown result={result} />}
          </div>

          <div className="space-y-4">
            <div className="bg-slate-800 rounded-2xl p-5 border border-slate-700/50">
              <h3 className="text-slate-300 font-semibold text-sm mb-4">
                How scoring works
              </h3>
              <div className="space-y-4">
                {categoryInfo.map((c) => (
                  <IconTile key={c.title} {...c} accent="cyan" />
                ))}
              </div>
            </div>

            <div className="bg-gradient-to-br from-cyan-500/10 to-transparent border border-cyan-500/30 rounded-2xl p-5">
              <p className="text-cyan-400 text-xs font-semibold mb-2 font-mono">
                → NEXT STEP
              </p>
              <div className="space-y-2 text-sm">
                <a
                  href="/improve"
                  className="flex items-center gap-2 text-slate-300 hover:text-cyan-400 transition"
                >
                  <span>✎</span> Fix weak sections with AI rewrite
                </a>
                <a
                  href="/chat"
                  className="flex items-center gap-2 text-slate-300 hover:text-cyan-400 transition"
                >
                  <span>💬</span> Ask AI to explain your score
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default ResumeReview;