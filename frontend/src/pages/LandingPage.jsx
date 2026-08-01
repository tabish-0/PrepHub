import { Link } from "react-router-dom";
import { useState, useEffect } from "react";

const terminalLines = [
  { type: "q", text: "Tell me about a challenging bug you fixed recently." },
  { type: "a", text: "I traced a race condition in our order-status updates..." },
  { type: "q", text: "How would you scale this API to 10x traffic?" },
  { type: "a", text: "I'd start with connection pooling and query caching..." },
];

const useTypingEffect = (lines, speed = 28, pause = 1400) => {
  const [lineIndex, setLineIndex] = useState(0);
  const [charIndex, setCharIndex] = useState(0);
  const [displayed, setDisplayed] = useState([]);

  useEffect(() => {
    if (lineIndex >= lines.length) return;
    const current = lines[lineIndex].text;

    if (charIndex < current.length) {
      const t = setTimeout(() => setCharIndex((c) => c + 1), speed);
      return () => clearTimeout(t);
    } else {
      const t = setTimeout(() => {
        setDisplayed((prev) => [...prev, lines[lineIndex]]);
        setLineIndex((i) => i + 1);
        setCharIndex(0);
      }, pause);
      return () => clearTimeout(t);
    }
  }, [charIndex, lineIndex, lines, speed, pause]);

  const currentPartial =
    lineIndex < lines.length
      ? { type: lines[lineIndex].type, text: lines[lineIndex].text.slice(0, charIndex) }
      : null;

  return { displayed, currentPartial, done: lineIndex >= lines.length };
};

const TerminalWindow = () => {
  const { displayed, currentPartial } = useTypingEffect(terminalLines);

  return (
    <div className="w-full max-w-lg bg-slate-950 rounded-xl border border-slate-800 shadow-2xl overflow-hidden">
      <div className="flex items-center gap-1.5 px-4 py-3 bg-slate-900 border-b border-slate-800">
        <span className="w-3 h-3 rounded-full bg-red-500/70" />
        <span className="w-3 h-3 rounded-full bg-yellow-500/70" />
        <span className="w-3 h-3 rounded-full bg-emerald-500/70" />
        <span className="ml-3 text-slate-500 text-xs font-mono">mock-interview.sh</span>
      </div>
      <div className="p-5 font-mono text-sm space-y-3 min-h-[220px]">
        {displayed.map((line, i) => (
          <p key={i} className={line.type === "q" ? "text-cyan-400" : "text-slate-400"}>
            <span className="text-slate-600">{line.type === "q" ? "?" : "$"}</span>{" "}
            {line.text}
          </p>
        ))}
        {currentPartial && (
          <p className={currentPartial.type === "q" ? "text-cyan-400" : "text-slate-400"}>
            <span className="text-slate-600">{currentPartial.type === "q" ? "?" : "$"}</span>{" "}
            {currentPartial.text}
            <span className="inline-block w-2 h-4 bg-cyan-400 ml-0.5 animate-pulse align-middle" />
          </p>
        )}
      </div>
    </div>
  );
};

const features = [
  {
    color: "indigo",
    title: "Build Your Profile",
    desc: "Education, skills, and target role — all in one place, feeding everything else the platform does for you.",
  },
  {
    color: "purple",
    title: "ATS Resume Analyzer",
    desc: "Paste a job description, get a real skill-match score and exactly which keywords your resume is missing.",
  },
  {
    color: "pink",
    title: "AI Mock Interview",
    desc: "Role-based or resume-based questions from Gemini, with constructive feedback on every answer you give.",
  },
  {
    color: "emerald",
    title: "Ask AI About Your Resume",
    desc: "Chat directly with an AI that's read your resume — ask what to improve, or if you're ready for the role.",
  },
];

const colorMap = {
  indigo: "border-indigo-500/30 text-indigo-400",
  purple: "border-purple-500/30 text-purple-400",
  pink: "border-pink-500/30 text-pink-400",
  emerald: "border-emerald-500/30 text-emerald-400",
};

const LandingPage = () => {
  return (
    <div className="min-h-screen bg-slate-900">
      {/* Nav */}
      <nav className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="font-mono text-cyan-400 text-lg font-bold">&gt;_</span>
          <span className="text-white font-semibold tracking-tight">PrepHub</span>
        </div>
        <div className="flex items-center gap-3">
          <Link
            to="/login"
            className="text-slate-300 hover:text-white text-sm font-medium transition"
          >
            Log In
          </Link>
          <Link
            to="/signup"
            className="px-4 py-2 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-900 text-sm font-semibold transition"
          >
            Get Started
          </Link>
        </div>
      </nav>

      {/* Hero */}
      <section className="max-w-6xl mx-auto px-6 pt-16 pb-24 grid md:grid-cols-2 gap-12 items-center">
        <div>
          <p className="font-mono text-cyan-400 text-sm mb-4">// placement prep, compiled</p>
          <h1 className="font-mono text-4xl sm:text-5xl font-bold text-white leading-tight mb-6">
            Debug your resume.
            <br />
            Ship your interview.
          </h1>
          <p className="text-slate-400 text-lg mb-8 max-w-md">
            One platform to build your profile, score your resume against
            real job descriptions, and rehearse interviews with an AI that
            actually read your work.
          </p>
          <div className="flex gap-4">
            <Link
              to="/signup"
              className="px-6 py-3 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-900 font-semibold transition"
            >
              Start Free
            </Link>
            <Link
              to="/login"
              className="px-6 py-3 rounded-lg border border-slate-700 text-slate-300 hover:border-slate-500 font-semibold transition"
            >
              Log In
            </Link>
          </div>
        </div>
        <div className="flex justify-center">
          <TerminalWindow />
        </div>
      </section>

      {/* Features */}
      <section className="max-w-6xl mx-auto px-6 pb-24">
        <h2 className="font-mono text-slate-500 text-sm mb-8 text-center">
          // what's under the hood
        </h2>
        <div className="grid sm:grid-cols-2 gap-5">
          {features.map((f) => (
            <div
              key={f.title}
              className={`bg-slate-800/50 border ${colorMap[f.color]} rounded-xl p-6`}
            >
              <h3 className={`font-semibold text-lg mb-2 ${colorMap[f.color].split(" ")[1]}`}>
                {f.title}
              </h3>
              <p className="text-slate-400 text-sm leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="max-w-6xl mx-auto px-6 pb-20 text-center">
        <div className="bg-slate-800/50 border border-slate-700 rounded-2xl py-12 px-6">
          <h2 className="text-2xl font-bold text-white mb-3">
            Ready to prep smarter?
          </h2>
          <p className="text-slate-400 mb-6">
            Free to use. Takes two minutes to set up your profile.
          </p>
          <Link
            to="/signup"
            className="inline-block px-6 py-3 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-900 font-semibold transition"
          >
            Create Your Account
          </Link>
        </div>
      </section>
    </div>
  );
};

export default LandingPage;