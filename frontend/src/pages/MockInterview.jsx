import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { startInterviewApi, submitAnswerApi } from "../api/interviewApi";
import { getMyResumesApi } from "../api/resumeApi";
import QuestionCard from "../components/interview/QuestionCard";
import Layout from "../components/common/Layout";
import PageHeader from "../components/common/PageHeader";
import IconTile from "../components/common/IconTile";
import Skeleton from "../components/common/Skeleton";
import { notifyError } from "../utils/toast";

const tips = [
  {
    icon: "📌",
    title: "Base it on your resume",
    text: "Pick a resume to get questions about your actual projects instead of generic role questions.",
  },
  {
    icon: "🚫",
    title: "Questions never repeat",
    text: "Every question you've ever been asked is remembered — each session gives you something new to practice.",
  },
  {
    icon: "📝",
    title: "Answer like it's real",
    text: "Write full answers — the AI feedback is only as useful as the detail you give it.",
  },
];

const MockInterview = () => {
  const [targetRole, setTargetRole] = useState("");
  const [resumes, setResumes] = useState([]);
  const [selectedResumeId, setSelectedResumeId] = useState("");
  const [fetchingResumes, setFetchingResumes] = useState(true);
  const [session, setSession] = useState(null);
  const [feedbackMap, setFeedbackMap] = useState({});
  const [currentIndex, setCurrentIndex] = useState(0);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const fetchResumes = async () => {
      try {
        const res = await getMyResumesApi();
        setResumes(res.data);
      } catch (err) {
        // optional
      } finally {
        setFetchingResumes(false);
      }
    };
    fetchResumes();
  }, []);

  const handleStart = async (e) => {
    e.preventDefault();
    if (!targetRole.trim()) return;

    setLoading(true);
    try {
      const payload = selectedResumeId
        ? { targetRole, resumeId: Number(selectedResumeId) }
        : { targetRole };

      const res = await startInterviewApi(payload);
      setSession(res.data);
      setCurrentIndex(0);
      setFeedbackMap({});
    } catch (err) {
      notifyError("Failed to start interview. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleAnswerSubmit = async (questionId, answerText) => {
    setSubmitting(true);
    try {
      const res = await submitAnswerApi(questionId, answerText);
      setFeedbackMap((prev) => ({ ...prev, [questionId]: res.data.feedback }));
    } catch (err) {
      notifyError("Failed to get feedback. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleNext = () => {
    if (currentIndex < session.questions.length - 1) {
      setCurrentIndex(currentIndex + 1);
    }
  };

  const handleRestart = () => {
    setSession(null);
    setTargetRole("");
    setSelectedResumeId("");
    setFeedbackMap({});
    setCurrentIndex(0);
  };

  // --- Setup screen ---
  if (!session) {
    return (
      <Layout>
        <div className="max-w-5xl mx-auto">
          <PageHeader
            eyebrow="ai mock interview"
            icon="◆"
            title="Practice Your Interview"
            description="Get 5 tailored questions with instant AI feedback — general role-based, or personalized from your actual resume."
            accent="pink"
          />

          <div className="grid lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2">
              <form
                onSubmit={handleStart}
                className="bg-slate-800 rounded-2xl shadow-xl p-6 sm:p-8 space-y-5 border border-slate-700/50"
              >
                <div>
                  <label className="block text-sm text-slate-300 mb-1">
                    Target Role
                  </label>
                  <input
                    type="text"
                    value={targetRole}
                    onChange={(e) => setTargetRole(e.target.value)}
                    required
                    placeholder="e.g. Backend Developer"
                    className="w-full px-4 py-2.5 rounded-lg bg-slate-700 text-white placeholder-slate-400 outline-none focus:ring-2 focus:ring-pink-500"
                  />
                </div>

                <div>
                  <label className="block text-sm text-slate-300 mb-1">
                    Base on Resume{" "}
                    <span className="text-slate-500">(optional)</span>
                  </label>
                  {fetchingResumes ? (
                    <Skeleton className="h-10 w-full" />
                  ) : resumes.length === 0 ? (
                    <p className="text-slate-500 text-sm">
                      No resumes uploaded —{" "}
                      <a href="/resume" className="text-pink-400 hover:underline">
                        upload one
                      </a>{" "}
                      for personalized questions.
                    </p>
                  ) : (
                    <select
                      value={selectedResumeId}
                      onChange={(e) => setSelectedResumeId(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-lg bg-slate-700 text-white outline-none focus:ring-2 focus:ring-pink-500"
                    >
                      <option value="">General role-based interview</option>
                      {resumes.map((r) => (
                        <option key={r.id} value={r.id}>
                          {r.fileName}
                        </option>
                      ))}
                    </select>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-2.5 rounded-lg bg-pink-600 hover:bg-pink-500 text-white font-semibold transition disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {loading ? "Generating questions..." : "Start Interview"}
                </button>
              </form>
            </div>

            <div className="space-y-4">
              <div className="bg-slate-800 rounded-2xl p-5 border border-slate-700/50">
                <h3 className="text-slate-300 font-semibold text-sm mb-4">
                  How this works
                </h3>
                <div className="space-y-4">
                  {tips.map((t) => (
                    <IconTile key={t.title} {...t} accent="pink" />
                  ))}
                </div>
              </div>

              <div className="bg-gradient-to-br from-pink-500/10 to-transparent border border-pink-500/30 rounded-2xl p-5">
                <p className="text-pink-400 text-xs font-semibold mb-2 font-mono">
                  → PAST SESSIONS
                </p>
                <p className="text-slate-300 text-sm">
                  Review or finish previous interviews in{" "}
                  <Link to="/interview/history" className="text-pink-400 hover:underline">
                    Interview History
                  </Link>
                  .
                </p>
              </div>
            </div>
          </div>
        </div>
      </Layout>
    );
  }

  // --- Active session screen ---
  const currentQuestion = session.questions[currentIndex];
  const currentFeedback = feedbackMap[currentQuestion.questionId];
  const isLastQuestion = currentIndex === session.questions.length - 1;
  const allAnswered = session.questions.every((q) => feedbackMap[q.questionId]);
  const answeredCount = session.questions.filter((q) => feedbackMap[q.questionId]).length;

  return (
    <Layout>
      <div className="max-w-2xl mx-auto space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <p className="font-mono text-pink-400 text-xs mb-1">
              // {session.targetRole}
            </p>
            <p className="text-white font-semibold">
              Question {currentIndex + 1} of {session.questions.length}
            </p>
          </div>
          <div className="flex gap-1">
            {session.questions.map((q, i) => (
              <span
                key={q.questionId}
                className={`w-6 h-1.5 rounded-full ${
                  feedbackMap[q.questionId]
                    ? "bg-emerald-500"
                    : i === currentIndex
                    ? "bg-pink-500"
                    : "bg-slate-700"
                }`}
              />
            ))}
          </div>
        </div>

        <QuestionCard
          key={currentQuestion.questionId}
          question={currentQuestion}
          onSubmit={handleAnswerSubmit}
          feedback={currentFeedback}
          submitting={submitting}
        />

        <div className="flex gap-3">
          {currentFeedback && !isLastQuestion && (
            <button
              onClick={handleNext}
              className="flex-1 py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-semibold transition"
            >
              Next Question →
            </button>
          )}
          {allAnswered && (
            <button
              onClick={handleRestart}
              className="flex-1 py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-semibold transition"
            >
              Start New Interview
            </button>
          )}
        </div>
      </div>
    </Layout>
  );
};

export default MockInterview;