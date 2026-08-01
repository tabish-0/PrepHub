import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { saveProfileApi, getMyProfileApi } from "../../api/profileApi";
import { notifySuccess, notifyError } from "../../utils/toast";
import Skeleton from "../common/Skeleton";

const ProfileForm = () => {
  const [formData, setFormData] = useState({
    education: "",
    skills: "",
    targetRole: "",
    bio: "",
  });
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);

  const navigate = useNavigate();

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const res = await getMyProfileApi();
        setFormData({
          education: res.data.education || "",
          skills: res.data.skills || "",
          targetRole: res.data.targetRole || "",
          bio: res.data.bio || "",
        });
      } catch (err) {
        // No profile yet — that's fine, keep the form empty
      } finally {
        setFetching(false);
      }
    };
    fetchProfile();
  }, []);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setLoading(true);

    try {
      await saveProfileApi(formData);
      notifySuccess("Profile saved successfully!");
      setTimeout(() => navigate("/dashboard"), 800);
    } catch (err) {
      const message =
        err.response?.data?.message || "Failed to save profile. Try again.";
      notifyError(typeof message === "string" ? message : "Failed to save profile.");
    } finally {
      setLoading(false);
    }
  };

  if (fetching) {
    return (
      <div className="w-full max-w-lg bg-slate-800 rounded-2xl shadow-xl p-8 space-y-5">
        <Skeleton className="h-8 w-2/3 mx-auto" />
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-20 w-full" />
        <Skeleton className="h-10 w-full" />
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="w-full max-w-lg bg-slate-800 rounded-2xl shadow-xl p-8 space-y-5"
    >
      <h2 className="text-2xl font-bold text-white text-center">
        Complete your profile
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

      <div>
        <label className="block text-sm text-slate-300 mb-1">Education</label>
        <input
          type="text"
          name="education"
          value={formData.education}
          onChange={handleChange}
          required
          placeholder="B.Tech Computer Science, XYZ University"
          className="w-full px-4 py-2.5 rounded-lg bg-slate-700 text-white placeholder-slate-400 outline-none focus:ring-2 focus:ring-indigo-500"
        />
      </div>

      <div>
        <label className="block text-sm text-slate-300 mb-1">
          Skills <span className="text-slate-500">(comma-separated)</span>
        </label>
        <input
          type="text"
          name="skills"
          value={formData.skills}
          onChange={handleChange}
          required
          placeholder="Java, React, SQL, Spring Boot"
          className="w-full px-4 py-2.5 rounded-lg bg-slate-700 text-white placeholder-slate-400 outline-none focus:ring-2 focus:ring-indigo-500"
        />
      </div>

      <div>
        <label className="block text-sm text-slate-300 mb-1">Target Role</label>
        <input
          type="text"
          name="targetRole"
          value={formData.targetRole}
          onChange={handleChange}
          required
          placeholder="Backend Developer"
          className="w-full px-4 py-2.5 rounded-lg bg-slate-700 text-white placeholder-slate-400 outline-none focus:ring-2 focus:ring-indigo-500"
        />
      </div>

      <div>
        <label className="block text-sm text-slate-300 mb-1">
          Bio <span className="text-slate-500">(optional)</span>
        </label>
        <textarea
          name="bio"
          value={formData.bio}
          onChange={handleChange}
          rows={3}
          placeholder="A short summary about yourself"
          className="w-full px-4 py-2.5 rounded-lg bg-slate-700 text-white placeholder-slate-400 outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
        />
      </div>

      <button
        type="submit"
        disabled={loading}
        className="w-full py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-semibold transition disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {loading ? "Saving..." : "Save Profile"}
      </button>
    </form>
  );
};

export default ProfileForm;