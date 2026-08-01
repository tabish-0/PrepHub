import { useState, useEffect } from "react";
import { uploadResumeApi, getMyResumesApi } from "../../api/resumeApi";
import { notifySuccess, notifyError } from "../../utils/toast";
import Skeleton from "../common/Skeleton";

const ResumeUpload = () => {
  const [file, setFile] = useState(null);
  const [resumes, setResumes] = useState([]);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);

  const fetchResumes = async () => {
    try {
      const res = await getMyResumesApi();
      setResumes(res.data);
    } catch (err) {
      // ignore for now
    } finally {
      setFetching(false);
    }
  };

  useEffect(() => {
    fetchResumes();
  }, []);

  const handleFileChange = (e) => {
    const selected = e.target.files[0];
    setError("");
    if (selected && selected.type !== "application/pdf") {
      notifyError("Only PDF files are allowed.");
      setFile(null);
      return;
    }
    setFile(selected);
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!file) {
      setError("Please select a PDF file first.");
      return;
    }

    setError("");
    setSuccess("");
    setLoading(true);

    try {
      await uploadResumeApi(file);
      notifySuccess("Resume uploaded successfully!");
      setFile(null);
      fetchResumes();
    } catch (err) {
      const message =
        err.response?.data?.message || "Upload failed. Please try again.";
      notifyError(typeof message === "string" ? message : "Upload failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-lg bg-slate-800 rounded-2xl shadow-xl p-8 space-y-6">
      <h2 className="text-2xl font-bold text-white text-center">
        Upload your Resume
      </h2>

      {error && (
        <div className="bg-red-500/10 border border-red-500 text-red-400 text-sm rounded-lg px-4 py-2">
          {error}
        </div>
      )}
      {success && (
        <div className="bg-green-500/10 border border-green-500 text-green-400 text-sm rounded-lg px-4 py-2">
          {success}
        </div>
      )}

      <form onSubmit={handleUpload} className="space-y-4">
        <label className="flex flex-col items-center justify-center border-2 border-dashed border-slate-600 rounded-xl p-8 cursor-pointer hover:border-indigo-500 transition">
          <input
            type="file"
            accept="application/pdf"
            onChange={handleFileChange}
            className="hidden"
          />
          <span className="text-slate-400 text-sm text-center">
            {file ? file.name : "Click to select a PDF resume"}
          </span>
        </label>

        <button
          type="submit"
          disabled={loading}
          className="w-full py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-semibold transition disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading ? "Uploading..." : "Upload Resume"}
        </button>
      </form>

      <div>
        <h3 className="text-slate-300 font-semibold mb-2 text-sm">
          Your uploaded resumes
        </h3>

        {fetching ? (
          <div className="space-y-2">
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
          </div>
        ) : resumes.length === 0 ? (
          <p className="text-slate-500 text-sm">No resumes uploaded yet.</p>
        ) : (
          <ul className="space-y-2">
            {resumes.map((r) => (
              <li
                key={r.id}
                className="flex items-center justify-between bg-slate-700 rounded-lg px-4 py-2.5 text-sm"
              >
                <span className="text-slate-200 truncate max-w-[220px]">
                  {r.fileName}
                </span>
                <a
                  href={r.fileUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-indigo-400 hover:underline shrink-0 ml-2"
                >
                  View
                </a>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
};

export default ResumeUpload;