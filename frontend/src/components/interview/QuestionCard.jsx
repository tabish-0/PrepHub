import { useState } from "react";

const QuestionCard = ({ question, onSubmit, feedback, submitting }) => {
  const [answer, setAnswer] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!answer.trim()) return;
    onSubmit(question.questionId, answer);
  };

  return (
    <div className="w-full bg-slate-800 rounded-2xl shadow-xl p-8 space-y-5">
      <div className="flex items-center justify-between">
        <span className="text-indigo-400 text-sm font-semibold">
          Question {question.questionOrder} of 5
        </span>
      </div>

      <p className="text-white text-lg leading-relaxed">
        {question.questionText}
      </p>

      {!feedback ? (
        <form onSubmit={handleSubmit} className="space-y-4">
          <textarea
            value={answer}
            onChange={(e) => setAnswer(e.target.value)}
            rows={6}
            placeholder="Type your answer here..."
            className="w-full px-4 py-3 rounded-lg bg-slate-700 text-white placeholder-slate-400 outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
          />
          <button
            type="submit"
            disabled={submitting}
            className="w-full py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-semibold transition disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {submitting ? "Getting feedback..." : "Submit Answer"}
          </button>
        </form>
      ) : (
        <div className="space-y-4">
          <div className="bg-slate-700/50 rounded-lg p-4">
            <p className="text-slate-400 text-xs font-semibold mb-1">
              YOUR ANSWER
            </p>
            <p className="text-slate-300 text-sm">{answer}</p>
          </div>

          <div className="bg-emerald-500/10 border border-emerald-500/30 rounded-lg p-4">
            <p className="text-emerald-400 text-xs font-semibold mb-1">
              AI FEEDBACK
            </p>
            <p className="text-slate-200 text-sm leading-relaxed">
              {feedback}
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

export default QuestionCard;