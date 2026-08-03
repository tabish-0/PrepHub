import { useState } from "react";
import ResumeReviewForm from "../components/review/ResumeReviewForm";
import ScoreBreakdown from "../components/review/ScoreBreakdown";
import Layout from "../components/common/Layout";

const ResumeReview = () => {
  const [result, setResult] = useState(null);

  return (
    <Layout>
      <div className="max-w-2xl mx-auto space-y-6">
        <ResumeReviewForm onResult={setResult} />
        {result && <ScoreBreakdown result={result} />}
      </div>
    </Layout>
  );
};

export default ResumeReview;