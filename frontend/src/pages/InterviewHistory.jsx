import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { getInterviewHistoryApi } from "../api/interviewApi";
import Layout from "../components/common/Layout";
import Skeleton from "../components/common/Skeleton";

const InterviewHistory = () => {
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const res = await getInterviewHistoryApi();
        setSessions(res.data);
      } catch (err) {
        // handled by empty state below
      } finally {
        setLoading(false);
      }
    };
    fetchHistory();
  }, []);

  return (
    <Layout>
      <div className="max-w-2xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold text-white">Interview History</h1>
          <Link
            to="/interview"
            className="px-4 py-2 rounded-lg bg-pink-600 hover:bg-pink-500 text-white text-sm font-semibold transition"
          >
            New Interview
          </Link>
        </div>

        {loading ? (
          <div className="space-y-3">
            <Skeleton className="h-20 w-full" />
            <Skeleton className="h-20 w-full" />
            <Skeleton className="h-20 w-full" />
          </div>
        ) : sessions.length === 0 ? (
          <div className="bg-slate-800 rounded-2xl p-10 text-center space-y-3">
            <p className="text-slate-300 font-medium">
              No interviews yet
            </p>
            <p className="text-slate-500 text-sm">
              Start your first mock interview to see your history here.
            </p>
            <Link
              to="/interview"
              className="inline-block mt-2 px-4 py-2 rounded-lg bg-pink-600 hover:bg-pink-500 text-white text-sm font-semibold transition"
            >
              Start Interview
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            {sessions.map((s) => (
              <Link
                key={s.sessionId}
                to={`/interview/history/${s.sessionId}`}
                className="block bg-slate-800 hover:bg-slate-800/70 border border-slate-700 rounded-xl p-5 transition"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-white font-semibold">{s.targetRole}</p>
                    <p className="text-slate-500 text-xs mt-1">
                      {new Date(s.createdAt).toLocaleDateString(undefined, {
                        year: "numeric",
                        month: "short",
                        day: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-slate-300 text-sm font-medium">
                      {s.answeredQuestions}/{s.totalQuestions} answered
                    </p>
                    {s.answeredQuestions === s.totalQuestions ? (
                      <span className="text-emerald-400 text-xs">Complete</span>
                    ) : (
                      <span className="text-yellow-400 text-xs">In progress</span>
                    )}
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
};

export default InterviewHistory;