import { useState, useEffect } from "react";
import { getMyResumesApi } from "../../api/resumeApi";
import { analyzeResumeApi } from "../../api/analyzerApi";
import { notifyError } from "../../utils/toast";
import Skeleton from "../common/Skeleton";

const JDInput = ({ onResult }) => {
  const [resumes, setResumes] = useState([]);
  const [selectedResumeId, setSelectedResumeId] = useState("");
  const [jobDescription, setJobDescription] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);

  useEffect(() => {
    const fetchResumes = async () => {
      try {
        const res = await getMyResumesApi();
        setResumes(res.data);
        if (res.data.length > 0) {
          setSelectedResumeId(res.data[0].id);
        }
      } catch (err) {
        setError("Failed to load your resumes.");
      } finally {
        setFetching(false);
      }
    };
    fetchResumes();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!selectedResumeId) {
      notifyError("Please select a resume first.");
      return;
    }
    if (!jobDescription.trim()) {
      notifyError("Please paste a job description.");
      return;
    }

    setLoading(true);
    try {
      const res = await analyzeResumeApi({
        resumeId: selectedResumeId,
        jobDescription,
      });
      onResult(res.data);
    } catch (err) {
      const message =
        err.response?.data?.message || "Failed to analyze resume.";
      notifyError(typeof message === "string" ? message : "Failed to analyze resume.");
    } finally {
      setLoading(false);
    }
  };

  if (fetching) {
    return (
      <div className="w-full bg-slate-800 rounded-2xl shadow-xl p-8 space-y-5">
        <Skeleton className="h-8 w-1/2 mx-auto" />
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-40 w-full" />
        <Skeleton className="h-10 w-full" />
      </div>
    );
  }

  if (resumes.length === 0) {
    return (
      <div className="w-full bg-slate-800 rounded-2xl shadow-xl p-8 text-center space-y-3">
        <p className="text-slate-300">You haven't uploaded a resume yet.</p>
        <a
          href="/resume"
          className="inline-block text-indigo-400 hover:underline text-sm"
        >
          Upload a resume first →
        </a>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="w-full bg-slate-800 rounded-2xl shadow-xl p-8 space-y-5"
    >
      <h2 className="text-2xl font-bold text-white text-center">
        Resume Analyzer
      </h2>

      {error && (
        <div className="bg-red-500/10 border border-red-500 text-red-400 text-sm rounded-lg px-4 py-2">
          {error}
        </div>
      )}

      <div>
        <label className="block text-sm text-slate-300 mb-1">
          Select Resume
        </label>
        <select
          value={selectedResumeId}
          onChange={(e) => setSelectedResumeId(e.target.value)}
          className="w-full px-4 py-2.5 rounded-lg bg-slate-700 text-white outline-none focus:ring-2 focus:ring-indigo-500"
        >
          {resumes.map((r) => (
            <option key={r.id} value={r.id}>
              {r.fileName}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="block text-sm text-slate-300 mb-1">
          Job Description
        </label>
        <textarea
          value={jobDescription}
          onChange={(e) => setJobDescription(e.target.value)}
          rows={8}
          placeholder="Paste the job description here..."
          className="w-full px-4 py-2.5 rounded-lg bg-slate-700 text-white placeholder-slate-400 outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
        />
      </div>

      <button
        type="submit"
        disabled={loading}
        className="w-full py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-semibold transition disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {loading ? "Analyzing..." : "Analyze Resume"}
      </button>
    </form>
  );
};

export default JDInput;