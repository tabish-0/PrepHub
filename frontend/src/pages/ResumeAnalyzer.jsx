import { useState, useEffect } from "react";
import JDInput from "../components/analyzer/JDInput";
import ATSScoreCard from "../components/analyzer/ATSScoreCard";
import Layout from "../components/common/Layout";
import PageHeader from "../components/common/PageHeader";
import IconTile from "../components/common/IconTile";
import { getMyResumesApi } from "../api/resumeApi";

const tips = [
  {
    icon: "🎯",
    title: "Match the exact wording",
    text: "If the JD says \"REST APIs\" and your resume says \"RESTful services\", make sure both phrasings appear somewhere.",
  },
  {
    icon: "🧩",
    title: "Skills, not sentences",
    text: "This scan looks for real tools and technologies — it won't reward buzzwords with no substance behind them.",
  },
  {
    icon: "🔁",
    title: "Test against multiple JDs",
    text: "Run this for each role you're applying to — missing keywords change with every job description.",
  },
];

const ResumeAnalyzer = () => {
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
          eyebrow="ats keyword analyzer"
          icon="🎯"
          title="Resume Analyzer"
          description="Paste a job description and get an instant keyword match score — the same first-pass filter most ATS systems run before a human ever sees your resume."
          accent="purple"
          stat={
            result
              ? { value: `${result.matchPercentage}%`, label: "last match score" }
              : resumeCount !== null
              ? { value: resumeCount, label: "resumes ready" }
              : null
          }
        />

        <div className="grid lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <JDInput onResult={setResult} />
            {result && <ATSScoreCard result={result} />}
          </div>

          <div className="space-y-4">
            <div className="bg-slate-800 rounded-2xl p-5 border border-slate-700/50">
              <h3 className="text-slate-300 font-semibold text-sm mb-4">
                How to get a better score
              </h3>
              <div className="space-y-4">
                {tips.map((t) => (
                  <IconTile key={t.title} {...t} accent="purple" />
                ))}
              </div>
            </div>

            <div className="bg-gradient-to-br from-purple-500/10 to-transparent border border-purple-500/30 rounded-2xl p-5">
              <p className="text-purple-400 text-xs font-semibold mb-2 font-mono">
                → GO DEEPER
              </p>
              <div className="space-y-2 text-sm">
                <a
                  href="/review"
                  className="flex items-center gap-2 text-slate-300 hover:text-purple-400 transition"
                >
                  <span>★</span> Get a full AI score breakdown
                </a>
                <a
                  href="/improve"
                  className="flex items-center gap-2 text-slate-300 hover:text-purple-400 transition"
                >
                  <span>✎</span> Let AI rewrite weak sections
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default ResumeAnalyzer;