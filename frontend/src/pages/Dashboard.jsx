import { useAuth } from "../hooks/useAuth";
import { Link } from "react-router-dom";

const Dashboard = () => {
  const { user, logout } = useAuth();

  return (
    <div className="min-h-screen bg-slate-900 flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-slate-800 rounded-2xl shadow-xl p-8 text-center space-y-4">
        <h1 className="text-2xl font-bold text-white">
          Welcome, {user?.fullName} 👋
        </h1>
        <p className="text-slate-400 text-sm">{user?.email}</p>

        <Link
          to="/profile"
          className="block w-full py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-semibold transition"
        >
          Complete Profile
        </Link>

        <Link
          to="/resume"
          className="block w-full py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-semibold transition"
        >
          Upload Resume
        </Link>

        <Link
          to="/analyzer"
          className="block w-full py-2.5 rounded-lg bg-purple-600 hover:bg-purple-500 text-white font-semibold transition"
        >
          Analyze Resume (ATS Score)
        </Link>

        <Link
          to="/interview"
          className="block w-full py-2.5 rounded-lg bg-pink-600 hover:bg-pink-500 text-white font-semibold transition"
        >
          AI Mock Interview
        </Link>

        <button
          onClick={logout}
          className="w-full py-2.5 rounded-lg bg-red-600 hover:bg-red-500 text-white font-semibold transition"
        >
          Log Out
        </button>
      </div>
    </div>
  );
};

export default Dashboard;