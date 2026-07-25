import { useState } from "react";
import JDInput from "../components/analyzer/JDInput";
import ATSScoreCard from "../components/analyzer/ATSScoreCard";

const ResumeAnalyzer = () => {
  const [result, setResult] = useState(null);

  return (
    <div className="min-h-screen bg-slate-900 flex items-center justify-center p-4">
      <div className="w-full max-w-2xl space-y-6 py-8">
        <JDInput onResult={setResult} />
        {result && <ATSScoreCard result={result} />}
      </div>
    </div>
  );
};

export default ResumeAnalyzer;