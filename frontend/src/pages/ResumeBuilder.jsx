import { useState } from "react";
import { generateResumeApi } from "../api/builderApi";
import ResumePreview from "../components/builder/ResumePreview";
import Layout from "../components/common/Layout";
import PageHeader from "../components/common/PageHeader";
import { notifyError } from "../utils/toast";

const emptyProject = { name: "", description: "" };
const emptyExperience = { role: "", company: "", duration: "", description: "" };

const ResumeBuilder = () => {
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  const [form, setForm] = useState({
    targetRole: "",
    fullName: "",
    email: "",
    phone: "",
    education: "",
    skills: "",
    achievements: "",
  });
  const [projects, setProjects] = useState([{ ...emptyProject }]);
  const [experience, setExperience] = useState([{ ...emptyExperience }]);

  const totalSteps = 5;

  const updateForm = (field, value) => setForm((f) => ({ ...f, [field]: value }));

  const updateProject = (i, field, value) => {
    const copy = [...projects];
    copy[i] = { ...copy[i], [field]: value };
    setProjects(copy);
  };
  const addProject = () => setProjects([...projects, { ...emptyProject }]);
  const removeProject = (i) => setProjects(projects.filter((_, idx) => idx !== i));

  const updateExperience = (i, field, value) => {
    const copy = [...experience];
    copy[i] = { ...copy[i], [field]: value };
    setExperience(copy);
  };
  const addExperience = () => setExperience([...experience, { ...emptyExperience }]);
  const removeExperience = (i) => setExperience(experience.filter((_, idx) => idx !== i));

  const canProceed = () => {
    if (step === 1) return form.targetRole.trim() && form.fullName.trim();
    if (step === 2) return form.education.trim();
    if (step === 3) return form.skills.trim();
    return true;
  };

  const handleGenerate = async () => {
    setLoading(true);
    try {
      const payload = {
        ...form,
        projects: projects.filter((p) => p.name.trim()),
        experience: experience.filter((e) => e.role.trim()),
      };
      const res = await generateResumeApi(payload);
      setResult(res.data);
    } catch (err) {
      notifyError("Failed to generate resume. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleRestart = () => {
    setResult(null);
    setStep(1);
  };

  if (result) {
    return (
      <Layout>
        <div className="max-w-4xl mx-auto">
          <div className="flex items-center justify-between mb-6 print:hidden">
            <PageHeader
              eyebrow="ai resume builder"
              icon="🪄"
              title="Your Generated Resume"
              description="Review below, then print or save as PDF. Nothing is stored automatically."
              accent="indigo"
            />
          </div>
          <button
            onClick={handleRestart}
            className="mb-4 text-sm text-slate-400 hover:text-white print:hidden"
          >
            ← Build another
          </button>
          <ResumePreview resume={result} />
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="max-w-3xl mx-auto">
        <PageHeader
          eyebrow="ai resume builder"
          icon="🪄"
          title="Build a Resume from Scratch"
          description="Answer a few questions and AI writes a complete, polished resume — grounded only in what you tell it."
          accent="indigo"
          stat={{ value: `${step}/${totalSteps}`, label: "step" }}
        />

        <div className="bg-slate-800 rounded-2xl border border-slate-700/50 p-6 sm:p-8 space-y-6">
          {/* Step indicator */}
          <div className="flex gap-1.5">
            {Array.from({ length: totalSteps }).map((_, i) => (
              <div
                key={i}
                className={`h-1.5 flex-1 rounded-full ${
                  i < step ? "bg-indigo-500" : "bg-slate-700"
                }`}
              />
            ))}
          </div>

          {/* Step 1: Basics */}
          {step === 1 && (
            <div className="space-y-4">
              <h3 className="text-white font-semibold">Basic Info</h3>
              <div>
                <label className="block text-sm text-slate-300 mb-1">Target Role</label>
                <input
                  value={form.targetRole}
                  onChange={(e) => updateForm("targetRole", e.target.value)}
                  placeholder="e.g. Backend Developer"
                  className="w-full px-4 py-2.5 rounded-lg bg-slate-700 text-white placeholder-slate-400 outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
              <div>
                <label className="block text-sm text-slate-300 mb-1">Full Name</label>
                <input
                  value={form.fullName}
                  onChange={(e) => updateForm("fullName", e.target.value)}
                  placeholder="Your name"
                  className="w-full px-4 py-2.5 rounded-lg bg-slate-700 text-white placeholder-slate-400 outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm text-slate-300 mb-1">Email (optional)</label>
                  <input
                    value={form.email}
                    onChange={(e) => updateForm("email", e.target.value)}
                    placeholder="you@example.com"
                    className="w-full px-4 py-2.5 rounded-lg bg-slate-700 text-white placeholder-slate-400 outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-sm text-slate-300 mb-1">Phone (optional)</label>
                  <input
                    value={form.phone}
                    onChange={(e) => updateForm("phone", e.target.value)}
                    placeholder="+91 ..."
                    className="w-full px-4 py-2.5 rounded-lg bg-slate-700 text-white placeholder-slate-400 outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Step 2: Education */}
          {step === 2 && (
            <div className="space-y-4">
              <h3 className="text-white font-semibold">Education</h3>
              <textarea
                value={form.education}
                onChange={(e) => updateForm("education", e.target.value)}
                rows={4}
                placeholder="e.g. B.Tech Computer Science, Guru Jambheshwar University (2023–2027)"
                className="w-full px-4 py-2.5 rounded-lg bg-slate-700 text-white placeholder-slate-400 outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
              />
            </div>
          )}

          {/* Step 3: Skills */}
          {step === 3 && (
            <div className="space-y-4">
              <h3 className="text-white font-semibold">Skills</h3>
              <textarea
                value={form.skills}
                onChange={(e) => updateForm("skills", e.target.value)}
                rows={3}
                placeholder="e.g. Java, Spring Boot, React, PostgreSQL, Docker"
                className="w-full px-4 py-2.5 rounded-lg bg-slate-700 text-white placeholder-slate-400 outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
              />
            </div>
          )}

          {/* Step 4: Projects + Experience */}
          {step === 4 && (
            <div className="space-y-6">
              <div>
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-white font-semibold">Projects</h3>
                  <button
                    onClick={addProject}
                    className="text-xs text-indigo-400 hover:underline"
                  >
                    + Add project
                  </button>
                </div>
                <div className="space-y-4">
                  {projects.map((p, i) => (
                    <div key={i} className="bg-slate-700/50 rounded-lg p-4 space-y-2">
                      <div className="flex justify-between items-center">
                        <input
                          value={p.name}
                          onChange={(e) => updateProject(i, "name", e.target.value)}
                          placeholder="Project name"
                          className="flex-1 px-3 py-2 rounded-lg bg-slate-700 text-white placeholder-slate-400 text-sm outline-none focus:ring-2 focus:ring-indigo-500"
                        />
                        {projects.length > 1 && (
                          <button
                            onClick={() => removeProject(i)}
                            className="ml-2 text-red-400 text-xs hover:underline"
                          >
                            Remove
                          </button>
                        )}
                      </div>
                      <textarea
                        value={p.description}
                        onChange={(e) => updateProject(i, "description", e.target.value)}
                        rows={2}
                        placeholder="What it does, tech used, your role..."
                        className="w-full px-3 py-2 rounded-lg bg-slate-700 text-white placeholder-slate-400 text-sm outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
                      />
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-white font-semibold">Experience (optional)</h3>
                  <button
                    onClick={addExperience}
                    className="text-xs text-indigo-400 hover:underline"
                  >
                    + Add experience
                  </button>
                </div>
                <div className="space-y-4">
                  {experience.map((e, i) => (
                    <div key={i} className="bg-slate-700/50 rounded-lg p-4 space-y-2">
                      <div className="grid sm:grid-cols-3 gap-2">
                        <input
                          value={e.role}
                          onChange={(ev) => updateExperience(i, "role", ev.target.value)}
                          placeholder="Role"
                          className="px-3 py-2 rounded-lg bg-slate-700 text-white placeholder-slate-400 text-sm outline-none focus:ring-2 focus:ring-indigo-500"
                        />
                        <input
                          value={e.company}
                          onChange={(ev) => updateExperience(i, "company", ev.target.value)}
                          placeholder="Company"
                          className="px-3 py-2 rounded-lg bg-slate-700 text-white placeholder-slate-400 text-sm outline-none focus:ring-2 focus:ring-indigo-500"
                        />
                        <input
                          value={e.duration}
                          onChange={(ev) => updateExperience(i, "duration", ev.target.value)}
                          placeholder="Duration"
                          className="px-3 py-2 rounded-lg bg-slate-700 text-white placeholder-slate-400 text-sm outline-none focus:ring-2 focus:ring-indigo-500"
                        />
                      </div>
                      <textarea
                        value={e.description}
                        onChange={(ev) => updateExperience(i, "description", ev.target.value)}
                        rows={2}
                        placeholder="What you did, impact, technologies..."
                        className="w-full px-3 py-2 rounded-lg bg-slate-700 text-white placeholder-slate-400 text-sm outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
                      />
                      {experience.length > 1 && (
                        <button
                          onClick={() => removeExperience(i)}
                          className="text-red-400 text-xs hover:underline"
                        >
                          Remove
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Step 5: Achievements + review */}
          {step === 5 && (
            <div className="space-y-4">
              <h3 className="text-white font-semibold">Achievements (optional)</h3>
              <textarea
                value={form.achievements}
                onChange={(e) => updateForm("achievements", e.target.value)}
                rows={4}
                placeholder={"One per line, e.g.\nSolved 500+ DSA problems\nTop 2 in Smart India Hackathon"}
                className="w-full px-4 py-2.5 rounded-lg bg-slate-700 text-white placeholder-slate-400 outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
              />
              <p className="text-slate-500 text-xs">
                Ready to generate your resume with AI.
              </p>
            </div>
          )}

          {/* Nav buttons */}
          <div className="flex gap-3 pt-2">
            {step > 1 && (
              <button
                onClick={() => setStep(step - 1)}
                className="px-5 py-2.5 rounded-lg border border-slate-600 text-slate-300 hover:border-slate-400 font-semibold text-sm transition"
              >
                ← Back
              </button>
            )}
            {step < totalSteps ? (
              <button
                onClick={() => canProceed() && setStep(step + 1)}
                disabled={!canProceed()}
                className="flex-1 py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-sm transition disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Continue →
              </button>
            ) : (
              <button
                onClick={handleGenerate}
                disabled={loading}
                className="flex-1 py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-sm transition disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? "Generating with AI..." : "✨ Generate Resume"}
              </button>
            )}
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default ResumeBuilder;