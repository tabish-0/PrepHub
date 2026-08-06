import { Routes, Route } from "react-router-dom";
import Login from "../pages/Login";
import Signup from "../pages/Signup";
import Dashboard from "../pages/Dashboard";
import ProfileSetup from "../pages/ProfileSetup";
import ResumeUploadPage from "../pages/ResumeUploadPage";
import ResumeAnalyzer from "../pages/ResumeAnalyzer";
import ProtectedRoute from "./ProtectedRoute";
import MockInterview from "../pages/MockInterview";
import LandingPage from "../pages/LandingPage";
import InterviewHistory from "../pages/InterviewHistory";
import InterviewSessionDetail from "../pages/InterviewSessionDetail";
import ResumeChat from "../pages/ResumeChat";
import ResumeReview from "../pages/ResumeReview";
import ResumeImprove from "../pages/ResumeImprove";
import ResumeBuilder from "../pages/ResumeBuilder";

const AppRoutes = () => {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<Signup />} />
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <Dashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/profile"
        element={
          <ProtectedRoute>
            <ProfileSetup />
          </ProtectedRoute>
        }
      />
      <Route
        path="/resume"
        element={
          <ProtectedRoute>
            <ResumeUploadPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/analyzer"
        element={
          <ProtectedRoute>
            <ResumeAnalyzer />
          </ProtectedRoute>
        }
      />
      <Route
        path="/interview"
        element={
          <ProtectedRoute>
            <MockInterview />
          </ProtectedRoute>
        }
      />
      <Route
        path="/interview/history"
        element={
          <ProtectedRoute>
            <InterviewHistory />
          </ProtectedRoute>
        }
      />
      <Route
        path="/interview/history/:sessionId"
        element={
          <ProtectedRoute>
            <InterviewSessionDetail />
          </ProtectedRoute>
        }
      />
      <Route
        path="/chat"
        element={
          <ProtectedRoute>
            <ResumeChat />
          </ProtectedRoute>
        }
      />
      <Route
        path="/review"
        element={
          <ProtectedRoute>
            <ResumeReview />
          </ProtectedRoute>
        }
      />
      <Route
        path="/improve"
        element={
          <ProtectedRoute>
            <ResumeImprove />
          </ProtectedRoute>
        }
      />
      <Route
        path="/builder"
        element={
          <ProtectedRoute>
            <ResumeBuilder />
          </ProtectedRoute>
        }
      />
    </Routes>
  );
};

export default AppRoutes;