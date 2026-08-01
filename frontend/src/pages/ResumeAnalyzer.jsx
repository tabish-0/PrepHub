import { useState } from "react";
import JDInput from "../components/analyzer/JDInput";
import ATSScoreCard from "../components/analyzer/ATSScoreCard";
import Layout from "../components/common/Layout";

const ResumeAnalyzer = () => {
  const [result, setResult] = useState(null);

  return (
    <Layout>
      <div className="max-w-2xl mx-auto space-y-6">
        <JDInput onResult={setResult} />
        {result && <ATSScoreCard result={result} />}
      </div>
    </Layout>
  );
};

export default ResumeAnalyzer;