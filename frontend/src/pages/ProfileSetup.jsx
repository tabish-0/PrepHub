import ProfileForm from "../components/profile/ProfileForm";
import Layout from "../components/common/Layout";
import PageHeader from "../components/common/PageHeader";
import IconTile from "../components/common/IconTile";

const tips = [
  {
    icon: "🎯",
    title: "Powers everything else",
    text: "Your target role feeds directly into Mock Interview questions and AI suggestions across the platform.",
  },
  {
    icon: "🧩",
    title: "List skills, not sentences",
    text: "Comma-separated skills work best — \"Java, Spring Boot, PostgreSQL\" rather than a paragraph.",
  },
  {
    icon: "🔄",
    title: "Keep it current",
    text: "Update your target role as you refine your job search — it changes what AI features assume about you.",
  },
];

const ProfileSetup = () => {
  return (
    <Layout>
      <div className="max-w-5xl mx-auto">
        <PageHeader
          eyebrow="your profile"
          icon="👤"
          title="Your Profile"
          description="Education, skills, and target role — the foundation every AI feature on PrepHub builds from."
          accent="indigo"
        />

        <div className="grid lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <ProfileForm />
          </div>

          <div className="space-y-4">
            <div className="bg-slate-800 rounded-2xl p-5 border border-slate-700/50">
              <h3 className="text-slate-300 font-semibold text-sm mb-4">
                Why this matters
              </h3>
              <div className="space-y-4">
                {tips.map((t) => (
                  <IconTile key={t.title} {...t} accent="indigo" />
                ))}
              </div>
            </div>

            <div className="bg-gradient-to-br from-indigo-500/10 to-transparent border border-indigo-500/30 rounded-2xl p-5">
              <p className="text-indigo-400 text-xs font-semibold mb-2 font-mono">
                → AFTER THIS
              </p>
              <div className="space-y-2 text-sm">
                <a
                  href="/resume"
                  className="flex items-center gap-2 text-slate-300 hover:text-indigo-400 transition"
                >
                  <span>📄</span> Upload your resume
                </a>
                <a
                  href="/interview"
                  className="flex items-center gap-2 text-slate-300 hover:text-indigo-400 transition"
                >
                  <span>◆</span> Start a mock interview
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default ProfileSetup;