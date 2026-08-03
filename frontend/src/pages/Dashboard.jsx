import { useAuth } from "../hooks/useAuth";
import { Link } from "react-router-dom";
import { useEffect, useState } from "react";
import Layout from "../components/common/Layout";
import Skeleton from "../components/common/Skeleton";
import { getMyProfileApi } from "../api/profileApi";
import { getMyResumesApi } from "../api/resumeApi";

const Dashboard = () => {
  const { user } = useAuth();
  const [hasProfile, setHasProfile] = useState(null);
  const [hasResume, setHasResume] = useState(null);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    const checkStatus = async () => {
      const profileResult = await getMyProfileApi()
        .then(() => true)
        .catch(() => false);

      const resumeResult = await getMyResumesApi()
        .then((res) => res.data.length > 0)
        .catch(() => false);

      setHasProfile(profileResult);
      setHasResume(resumeResult);
      setChecking(false);
    };
    checkStatus();
  }, []);

  const links = [
    { to: "/profile", label: "Complete Profile", color: "bg-indigo-600 hover:bg-indigo-500" },
    { to: "/resume", label: "Upload Resume", color: "bg-emerald-600 hover:bg-emerald-500" },
    { to: "/analyzer", label: "Analyze Resume (ATS Score)", color: "bg-purple-600 hover:bg-purple-500" },
    { to: "/interview", label: "AI Mock Interview", color: "bg-pink-600 hover:bg-pink-500" },
    { to: "/chat", label: "Ask AI About My Resume", color: "bg-teal-600 hover:bg-teal-500" },
    { to: "/review", label: "AI Score Breakdown", color: "bg-cyan-600 hover:bg-cyan-500" },
  ];

  return (
    <Layout>
      <div className="max-w-2xl mx-auto space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-white">
            Welcome, {user?.fullName} 👋
          </h1>
          <p className="text-slate-400 text-sm mt-1">{user?.email}</p>
        </div>

        {checking ? (
          <Skeleton className="h-16 w-full" />
        ) : !hasProfile ? (
          <div className="bg-indigo-500/10 border border-indigo-500/30 rounded-xl p-5 flex items-center justify-between gap-4">
            <div>
              <p className="text-indigo-300 font-semibold text-sm">
                Your profile is empty
              </p>
              <p className="text-slate-400 text-sm mt-0.5">
                Add your education, skills, and target role to get started.
              </p>
            </div>
            <Link
              to="/profile"
              className="shrink-0 px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold transition"
            >
              Set Up
            </Link>
          </div>
        ) : !hasResume ? (
          <div className="bg-emerald-500/10 border border-emerald-500/30 rounded-xl p-5 flex items-center justify-between gap-4">
            <div>
              <p className="text-emerald-300 font-semibold text-sm">
                No resume uploaded yet
              </p>
              <p className="text-slate-400 text-sm mt-0.5">
                Upload a resume to unlock the ATS analyzer and personalized interviews.
              </p>
            </div>
            <Link
              to="/resume"
              className="shrink-0 px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-semibold transition"
            >
              Upload
            </Link>
          </div>
        ) : null}

        <div className="grid sm:grid-cols-2 gap-4">
          {links.map((link) => (
            <Link
              key={link.to}
              to={link.to}
              className={`block text-center py-4 rounded-xl text-white font-semibold transition ${link.color}`}
            >
              {link.label}
            </Link>
          ))}
        </div>
      </div>
    </Layout>
  );
};

export default Dashboard;