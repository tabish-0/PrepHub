import { useState, useEffect } from "react";
import { startInterviewApi, submitAnswerApi } from "../api/interviewApi";
import { getMyResumesApi } from "../api/resumeApi";
import QuestionCard from "../components/interview/QuestionCard";
import Layout from "../components/common/Layout";
import Skeleton from "../components/common/Skeleton";
import { notifyError } from "../utils/toast";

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
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchResumes = async () => {
      try {
        const res = await getMyResumesApi();
        setResumes(res.data);
      } catch (err) {
        // optional — silently ignore, resume selection just won't be offered
      } finally {
        setFetchingResumes(false);
      }
    };
    fetchResumes();
  }, []);

  const handleStart = async (e) => {
    e.preventDefault();
    if (!targetRole.trim()) return;

    setError("");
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
    setError("");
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

  if (!session) {
    return (
      <Layout>
        <div className="max-w-md mx-auto">
          <form
            onSubmit={handleStart}
            className="w-full bg-slate-800 rounded-2xl shadow-xl p-8 space-y-5"
          >
            <h2 className="text-2xl font-bold text-white text-center">
              AI Mock Interview
            </h2>
            <p className="text-slate-400 text-sm text-center">
              Get tailored questions with instant AI feedback — optionally
              based on your actual resume, and never repeated.
            </p>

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
                className="w-full px-4 py-2.5 rounded-lg bg-slate-700 text-white placeholder-slate-400 outline-none focus:ring-2 focus:ring-indigo-500"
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
                  <a href="/resume" className="text-indigo-400 hover:underline">
                    upload one
                  </a>{" "}
                  for personalized questions.
                </p>
              ) : (
                <select
                  value={selectedResumeId}
                  onChange={(e) => setSelectedResumeId(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-lg bg-slate-700 text-white outline-none focus:ring-2 focus:ring-indigo-500"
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
              className="w-full py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-semibold transition disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? "Generating questions..." : "Start Interview"}
            </button>
          </form>
        </div>
      </Layout>
    );
  }

  const currentQuestion = session.questions[currentIndex];
  const currentFeedback = feedbackMap[currentQuestion.questionId];
  const isLastQuestion = currentIndex === session.questions.length - 1;
  const allAnswered = session.questions.every((q) => feedbackMap[q.questionId]);

  return (
    <Layout>
      <div className="max-w-2xl mx-auto space-y-4">
        <div className="text-center">
          <p className="text-slate-400 text-sm">
            Mock Interview — {session.targetRole}
          </p>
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