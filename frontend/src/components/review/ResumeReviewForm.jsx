import { useState, useEffect } from "react";
import { getMyResumesApi } from "../../api/resumeApi";
import { reviewResumeApi } from "../../api/reviewApi";
import Skeleton from "../common/Skeleton";
import { notifyError } from "../../utils/toast";

const ResumeReviewForm = ({ onResult }) => {
  const [resumes, setResumes] = useState([]);
  const [selectedResumeId, setSelectedResumeId] = useState("");
  const [jobDescription, setJobDescription] = useState("");
  const [fetching, setFetching] = useState(true);
  const [loading, setLoading] = useState(false);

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

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedResumeId) {
      notifyError("Please select a resume first.");
      return;
    }

    setLoading(true);
    try {
      const res = await reviewResumeApi({
        resumeId: selectedResumeId,
        jobDescription: jobDescription.trim() || null,
      });
      onResult(res.data);
    } catch (err) {
      notifyError("Failed to generate review. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  if (fetching) {
    return (
      <div className="w-full bg-slate-800 rounded-2xl shadow-xl p-8 space-y-5">
        <Skeleton className="h-8 w-1/2 mx-auto" />
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-10 w-full" />
      </div>
    );
  }

  if (resumes.length === 0) {
    return (
      <div className="w-full bg-slate-800 rounded-2xl p-10 text-center space-y-3">
        <p className="text-slate-300 font-medium">No resume uploaded yet</p>
        <a
          href="/resume"
          className="inline-block mt-2 px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-semibold transition"
        >
          Upload Resume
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
        AI Resume Review
      </h2>
      <p className="text-slate-400 text-sm text-center">
        Get a detailed score breakdown, missing skills, and actionable
        suggestions from AI.
      </p>

      <div>
        <label className="block text-sm text-slate-300 mb-1">
          Select Resume
        </label>
        <select
          value={selectedResumeId}
          onChange={(e) => setSelectedResumeId(e.target.value)}
          className="w-full px-4 py-2.5 rounded-lg bg-slate-700 text-white outline-none focus:ring-2 focus:ring-cyan-500"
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
          Job Description <span className="text-slate-500">(optional)</span>
        </label>
        <textarea
          value={jobDescription}
          onChange={(e) => setJobDescription(e.target.value)}
          rows={5}
          placeholder="Paste a JD to score fit against a specific role..."
          className="w-full px-4 py-2.5 rounded-lg bg-slate-700 text-white placeholder-slate-400 outline-none focus:ring-2 focus:ring-cyan-500 resize-none"
        />
      </div>

      <button
        type="submit"
        disabled={loading}
        className="w-full py-2.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white font-semibold transition disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {loading ? "Analyzing with AI..." : "Get AI Score Breakdown"}
      </button>
    </form>
  );
};

export default ResumeReviewForm;