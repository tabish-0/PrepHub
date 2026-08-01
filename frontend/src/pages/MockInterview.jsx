import { useState } from "react";
import { startInterviewApi, submitAnswerApi } from "../api/interviewApi";
import QuestionCard from "../components/interview/QuestionCard";

const MockInterview = () => {
  const [targetRole, setTargetRole] = useState("");
  const [session, setSession] = useState(null);
  const [feedbackMap, setFeedbackMap] = useState({});
  const [currentIndex, setCurrentIndex] = useState(0);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const handleStart = async (e) => {
    e.preventDefault();
    if (!targetRole.trim()) return;

    setError("");
    setLoading(true);
    try {
      const res = await startInterviewApi(targetRole);
      setSession(res.data);
      setCurrentIndex(0);
      setFeedbackMap({});
    } catch (err) {
      setError("Failed to start interview. Please try again.");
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
      setError("Failed to get feedback. Please try again.");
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
    setFeedbackMap({});
    setCurrentIndex(0);
  };

  if (!session) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center p-4">
        <form
          onSubmit={handleStart}
          className="w-full max-w-md bg-slate-800 rounded-2xl shadow-xl p-8 space-y-5"
        >
          <h2 className="text-2xl font-bold text-white text-center">
            AI Mock Interview
          </h2>
          <p className="text-slate-400 text-sm text-center">
            Enter your target role and get 5 tailored interview questions
            with instant AI feedback.
          </p>

          {error && (
            <div className="bg-red-500/10 border border-red-500 text-red-400 text-sm rounded-lg px-4 py-2">
              {error}
            </div>
          )}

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

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-semibold transition disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? "Generating questions..." : "Start Interview"}
          </button>
        </form>
      </div>
    );
  }

  const currentQuestion = session.questions[currentIndex];
  const currentFeedback = feedbackMap[currentQuestion.questionId];
  const isLastQuestion = currentIndex === session.questions.length - 1;
  const allAnswered = session.questions.every((q) => feedbackMap[q.questionId]);

  return (
    <div className="min-h-screen bg-slate-900 flex items-center justify-center p-4">
      <div className="w-full max-w-2xl space-y-4 py-8">
        <div className="text-center">
          <p className="text-slate-400 text-sm">
            Mock Interview — {session.targetRole}
          </p>
        </div>

        {error && (
          <div className="bg-red-500/10 border border-red-500 text-red-400 text-sm rounded-lg px-4 py-2">
            {error}
          </div>
        )}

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
    </div>
  );
};

export default MockInterview;