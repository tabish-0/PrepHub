import { useState, useEffect } from "react";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Cell,
} from "recharts";
import { Link } from "react-router-dom";
import { getDashboardAnalyticsApi } from "../../api/dashboardApi";
import Skeleton from "../common/Skeleton";
import KpiCard from "./KpiCard";

const CustomTooltip = ({ active, payload, label, suffix = "/100" }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-xs">
      <p className="text-slate-400">{label}</p>
      <p className="text-cyan-400 font-semibold">
        {payload[0].value}
        {suffix}
      </p>
    </div>
  );
};

const barColor = (pct) => {
  if (pct >= 75) return "#10b981"; // emerald
  if (pct >= 45) return "#eab308"; // yellow
  return "#ef4444"; // red
};

const AnalyticsSection = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await getDashboardAnalyticsApi();
        setData(res.data);
      } catch (err) {
        // silently fail
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-24 w-full" />
        </div>
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  if (!data) return null;

  const kpis = [
    {
      label: "Resumes",
      value: data.resumeCount,
      accent: "text-emerald-400",
      icon: "📄",
    },
    {
      label: "AI Reviews",
      value: data.reviewCount,
      accent: "text-cyan-400",
      icon: "★",
    },
    {
      label: "Interviews",
      value: data.interviewCount,
      accent: "text-pink-400",
      icon: "◆",
    },
    {
      label: "Latest Score",
      value: data.latestScore !== null ? `${data.latestScore}` : "—",
      accent:
        data.latestScore >= 75
          ? "text-emerald-400"
          : data.latestScore >= 45
          ? "text-yellow-400"
          : data.latestScore !== null
          ? "text-red-400"
          : "text-slate-500",
      icon: "▲",
    },
  ];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {kpis.map((k) => (
          <KpiCard key={k.label} {...k} />
        ))}
      </div>

      {!data.latestScore ? (
        <div className="bg-slate-800 rounded-2xl p-10 text-center space-y-3 border border-slate-700/50">
          <p className="text-slate-300 font-medium">
            No AI reviews yet — run your first one
          </p>
          <p className="text-slate-500 text-sm max-w-sm mx-auto">
            Get a full category breakdown, missing skills, and score
            tracking every time you review a resume.
          </p>
          <Link
            to="/review"
            className="inline-block mt-2 px-5 py-2.5 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-900 text-sm font-semibold transition"
          >
            Run AI Review
          </Link>
        </div>
      ) : (
        <>
          <div className="grid md:grid-cols-2 gap-4">
            <div className="bg-slate-800 rounded-2xl p-6 border border-slate-700/50">
              <h3 className="text-slate-300 font-semibold text-sm mb-4">
                Score by Category
              </h3>
              <ResponsiveContainer width="100%" height={240}>
                <BarChart
                  data={data.latestBreakdown.map((c) => ({
                    ...c,
                    pct: Math.round((c.score / c.max) * 100),
                  }))}
                  layout="vertical"
                  margin={{ left: 10 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" horizontal={false} />
                  <XAxis type="number" domain={[0, 100]} stroke="#64748b" fontSize={11} />
                  <YAxis
                    dataKey="name"
                    type="category"
                    stroke="#94a3b8"
                    fontSize={12}
                    width={80}
                  />
                  <Tooltip content={<CustomTooltip suffix="%" />} />
                  <Bar dataKey="pct" radius={[0, 4, 4, 0]}>
                    {data.latestBreakdown.map((c, i) => (
                      <Cell key={i} fill={barColor((c.score / c.max) * 100)} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div className="bg-slate-800 rounded-2xl p-6 border border-slate-700/50">
              <h3 className="text-slate-300 font-semibold text-sm mb-4">
                Score Trend
              </h3>
              {data.trend.length > 1 ? (
                <ResponsiveContainer width="100%" height={240}>
                  <LineChart
                    data={data.trend.map((p, i) => ({
                      name: new Date(p.date).toLocaleDateString(undefined, {
                        month: "short",
                        day: "numeric",
                      }),
                      score: p.score,
                    }))}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                    <XAxis dataKey="name" stroke="#64748b" fontSize={11} />
                    <YAxis domain={[0, 100]} stroke="#64748b" fontSize={11} />
                    <Tooltip content={<CustomTooltip />} />
                    <Line
                      type="monotone"
                      dataKey="score"
                      stroke="#22d3ee"
                      strokeWidth={2}
                      dot={{ fill: "#22d3ee", r: 4 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-[240px] flex items-center justify-center text-center px-4">
                  <p className="text-slate-500 text-sm">
                    Run another AI Review to start tracking your trend over
                    time.
                  </p>
                </div>
              )}
            </div>
          </div>

          {data.topMissingSkills?.length > 0 && (
            <div className="bg-slate-800 rounded-2xl p-6 border border-slate-700/50">
              <h3 className="text-slate-300 font-semibold text-sm mb-3">
                Top Missing Skills
              </h3>
              <div className="flex flex-wrap gap-2">
                {data.topMissingSkills.map((s) => (
                  <span
                    key={s}
                    className="bg-red-500/10 border border-red-500 text-red-400 text-xs px-3 py-1 rounded-full"
                  >
                    {s}
                  </span>
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default AnalyticsSection;