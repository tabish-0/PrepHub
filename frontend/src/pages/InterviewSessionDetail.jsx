import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { getSessionDetailApi, submitAnswerApi } from "../api/interviewApi";
import Layout from "../components/common/Layout";
import Skeleton from "../components/common/Skeleton";
import { notifyError } from "../utils/toast";

const AnswerForm = ({ question, onAnswered }) => {
  const [answer, setAnswer] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!answer.trim()) return;

    setSubmitting(true);
    try {
      const res = await submitAnswerApi(question.questionId, answer);
      onAnswered(question.questionId, answer, res.data.feedback);
    } catch (err) {
      notifyError("Failed to get feedback. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <textarea
        value={answer}
        onChange={(e) => setAnswer(e.target.value)}
        rows={5}
        placeholder="Type your answer here..."
        className="w-full px-4 py-3 rounded-lg bg-slate-700 text-white placeholder-slate-400 outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
      />
      <button
        type="submit"
        disabled={submitting}
        className="w-full py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-semibold transition disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {submitting ? "Getting feedback..." : "Submit Answer"}
      </button>
    </form>
  );
};

const InterviewSessionDetail = () => {
  const { sessionId } = useParams();
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchDetail = async () => {
      try {
        const res = await getSessionDetailApi(sessionId);
        setSession(res.data);
      } catch (err) {
        setError("Could not load this interview session.");
      } finally {
        setLoading(false);
      }
    };
    fetchDetail();
  }, [sessionId]);

  const handleAnswered = (questionId, answerText, aiFeedback) => {
    setSession((prev) => ({
      ...prev,
      questions: prev.questions.map((q) =>
        q.questionId === questionId ? { ...q, answerText, aiFeedback } : q
      ),
    }));
  };

  return (
    <Layout>
      <div className="max-w-2xl mx-auto space-y-4">
        <Link
          to="/interview/history"
          className="inline-block text-slate-400 hover:text-white text-sm"
        >
          ← Back to history
        </Link>

        {loading ? (
          <div className="space-y-4">
            <Skeleton className="h-8 w-1/2" />
            <Skeleton className="h-32 w-full" />
            <Skeleton className="h-32 w-full" />
          </div>
        ) : error ? (
          <div className="bg-red-500/10 border border-red-500 text-red-400 text-sm rounded-lg px-4 py-3">
            {error}
          </div>
        ) : (
          <>
            <div>
              <h1 className="text-2xl font-bold text-white">
                {session.targetRole}
              </h1>
              <p className="text-slate-500 text-sm mt-1">
                {new Date(session.createdAt).toLocaleDateString(undefined, {
                  year: "numeric",
                  month: "short",
                  day: "numeric",
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </p>
            </div>

            <div className="space-y-4">
              {session.questions.map((q) => (
                <div
                  key={q.questionId}
                  className="bg-slate-800 rounded-2xl p-6 space-y-4"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-indigo-400 text-xs font-semibold">
                      Question {q.questionOrder}
                    </span>
                  </div>
                  <p className="text-white">{q.questionText}</p>

                  {q.answerText ? (
                    <>
                      <div className="bg-slate-700/50 rounded-lg p-4">
                        <p className="text-slate-400 text-xs font-semibold mb-1">
                          YOUR ANSWER
                        </p>
                        <p className="text-slate-300 text-sm">{q.answerText}</p>
                      </div>
                      {q.aiFeedback && (
                        <div className="bg-emerald-500/10 border border-emerald-500/30 rounded-lg p-4">
                          <p className="text-emerald-400 text-xs font-semibold mb-1">
                            AI FEEDBACK
                          </p>
                          <p className="text-slate-200 text-sm leading-relaxed">
                            {q.aiFeedback}
                          </p>
                        </div>
                      )}
                    </>
                  ) : (
                    <AnswerForm question={q} onAnswered={handleAnswered} />
                  )}
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </Layout>
  );
};

export default InterviewSessionDetail;