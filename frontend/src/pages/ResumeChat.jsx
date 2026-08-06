import { useState, useEffect, useRef } from "react";
import { getMyResumesApi } from "../api/resumeApi";
import { sendChatMessageApi } from "../api/chatApi";
import Layout from "../components/common/Layout";
import PageHeader from "../components/common/PageHeader";
import IconTile from "../components/common/IconTile";
import Skeleton from "../components/common/Skeleton";
import { notifyError } from "../utils/toast";

const suggestedPrompts = [
  "How can I improve this resume?",
  "Am I ready for a Java Developer role?",
  "What projects should I build next?",
  "Is my resume ATS-friendly?",
];

const tips = [
  {
    icon: "🧠",
    title: "It's read your whole resume",
    text: "Ask about specific projects, gaps, or wording — the AI references your actual content, not generic advice.",
  },
  {
    icon: "🔄",
    title: "Conversation carries context",
    text: "Follow-up questions build on what you've already asked — no need to repeat yourself.",
  },
  {
    icon: "🎯",
    title: "Be specific for best results",
    text: "\"Is my KaamWala project impressive?\" gets a sharper answer than \"Is this good?\"",
  },
];

const ResumeChat = () => {
  const [resumes, setResumes] = useState([]);
  const [selectedResumeId, setSelectedResumeId] = useState("");
  const [fetching, setFetching] = useState(true);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const bottomRef = useRef(null);

  useEffect(() => {
    const fetchResumes = async () => {
      try {
        const res = await getMyResumesApi();
        setResumes(res.data);
        if (res.data.length > 0) setSelectedResumeId(res.data[0].id);
      } catch (err) {
        // handled by empty state below
      } finally {
        setFetching(false);
      }
    };
    fetchResumes();
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, sending]);

  const sendMessage = async (text) => {
    if (!text.trim() || !selectedResumeId) return;

    const userMessage = { role: "user", text };
    const newMessages = [...messages, userMessage];
    setMessages(newMessages);
    setInput("");
    setSending(true);

    try {
      const history = messages.map((m) => ({ role: m.role, text: m.text }));
      const res = await sendChatMessageApi(selectedResumeId, text, history);
      setMessages([...newMessages, { role: "ai", text: res.data.reply }]);
    } catch (err) {
      notifyError("Failed to get a response. Please try again.");
      setMessages(messages);
    } finally {
      setSending(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    sendMessage(input);
  };

  const handleResumeChange = (e) => {
    setSelectedResumeId(e.target.value);
    setMessages([]);
  };

  return (
    <Layout>
      <div className="max-w-5xl mx-auto">
        <PageHeader
          eyebrow="ai resume chat"
          icon="💬"
          title="Ask AI About Your Resume"
          description="A conversation with an AI that's actually read your resume — ask for improvements, role readiness, or what to build next."
          accent="emerald"
          stat={messages.length > 0 ? { value: messages.filter(m => m.role === "user").length, label: "questions asked" } : null}
        />

        <div className="grid lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            {fetching ? (
              <Skeleton className="h-96 w-full" />
            ) : resumes.length === 0 ? (
              <div className="bg-slate-800 rounded-2xl p-10 text-center space-y-3 border border-slate-700/50">
                <p className="text-slate-300 font-medium">No resume uploaded yet</p>
                <p className="text-slate-500 text-sm">
                  Upload a resume to start chatting with AI about it.
                </p>
                <a
                  href="/resume"
                  className="inline-block mt-2 px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-semibold transition"
                >
                  Upload Resume
                </a>
              </div>
            ) : (
              <div className="flex flex-col h-[600px] bg-slate-800 rounded-2xl border border-slate-700/50 overflow-hidden">
                <div className="p-4 border-b border-slate-700/50">
                  <select
                    value={selectedResumeId}
                    onChange={handleResumeChange}
                    className="w-full px-4 py-2 rounded-lg bg-slate-700 border border-slate-600 text-white text-sm outline-none focus:ring-2 focus:ring-emerald-500"
                  >
                    {resumes.map((r) => (
                      <option key={r.id} value={r.id}>
                        {r.fileName}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex-1 p-4 overflow-y-auto space-y-4">
                  {messages.length === 0 ? (
                    <div className="h-full flex flex-col items-center justify-center text-center space-y-4 px-6">
                      <span className="text-4xl">💬</span>
                      <p className="text-slate-400 text-sm max-w-xs">
                        Ask anything about this resume — improvements, readiness for a
                        role, or what to build next.
                      </p>
                      <div className="flex flex-wrap gap-2 justify-center">
                        {suggestedPrompts.map((p) => (
                          <button
                            key={p}
                            onClick={() => sendMessage(p)}
                            className="px-3 py-1.5 rounded-full border border-slate-600 text-slate-300 text-xs hover:border-emerald-500 hover:text-emerald-400 transition"
                          >
                            {p}
                          </button>
                        ))}
                      </div>
                    </div>
                  ) : (
                    messages.map((m, i) => (
                      <div
                        key={i}
                        className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}
                      >
                        <div
                          className={`max-w-[80%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${
                            m.role === "user"
                              ? "bg-emerald-600 text-white"
                              : "bg-slate-700 text-slate-200"
                          }`}
                        >
                          {m.text}
                        </div>
                      </div>
                    ))
                  )}
                  {sending && (
                    <div className="flex justify-start">
                      <div className="bg-slate-700 text-slate-400 rounded-2xl px-4 py-2.5 text-sm">
                        Thinking...
                      </div>
                    </div>
                  )}
                  <div ref={bottomRef} />
                </div>

                <form onSubmit={handleSubmit} className="p-4 border-t border-slate-700/50 flex gap-2">
                  <input
                    type="text"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    placeholder="Ask about your resume..."
                    className="flex-1 px-4 py-2.5 rounded-lg bg-slate-700 border border-slate-600 text-white placeholder-slate-500 text-sm outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                  <button
                    type="submit"
                    disabled={sending || !input.trim()}
                    className="px-5 py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-sm transition disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Send
                  </button>
                </form>
              </div>
            )}
          </div>

          <div className="space-y-4">
            <div className="bg-slate-800 rounded-2xl p-5 border border-slate-700/50">
              <h3 className="text-slate-300 font-semibold text-sm mb-4">
                Getting the most out of it
              </h3>
              <div className="space-y-4">
                {tips.map((t) => (
                  <IconTile key={t.title} {...t} accent="emerald" />
                ))}
              </div>
            </div>

            <div className="bg-gradient-to-br from-emerald-500/10 to-transparent border border-emerald-500/30 rounded-2xl p-5">
              <p className="text-emerald-400 text-xs font-semibold mb-2 font-mono">
                → TRY ASKING
              </p>
              <div className="space-y-1.5 text-sm text-slate-300">
                <p>"What's missing for a senior role?"</p>
                <p>"Rewrite my summary to sound more confident"</p>
                <p>"Which project should I lead with?"</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default ResumeChat;