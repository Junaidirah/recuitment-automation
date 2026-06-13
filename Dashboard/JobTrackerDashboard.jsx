/**
 * Job Application Tracker Dashboard
 * Stack: React + Recharts + Tailwind (core utility classes)
 *
 * Data shape matches schema.sql:
 *   applications, jobs, ats_match_scores, candidates
 *
 * To wire real API:
 *   Replace the `MOCK_*` objects at top with fetch() calls to your NestJS API,
 *   e.g.: const data = await fetch('/api/v1/applications/overview').then(r => r.json())
 */

import { useState, useMemo } from "react";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  FunnelChart, Funnel, LabelList,
  RadarChart, PolarGrid, PolarAngleAxis, Radar,
  PieChart, Pie, Cell, Legend,
  LineChart, Line,
} from "recharts";

// ─── Mock data — synced dari master_jobs.csv (135 rows) + analysis 2026-06-12 ─
// Last synced: 2026-06-12 | jobs: 135 (LinkedIn:59, Indeed:76) | Indonesia: 112
// To wire real API: replace fetch() calls to server/ REST API

const MOCK_CANDIDATE = {
  name: "Junaidi Rahmat",
  role: "Software Engineer (Part-Time) @ PT Ekhalasi Langit Biru",
  location: "Bandung, West Java, Indonesia",
  ats_score: 94,
  ats_grade: "Excellent",
  years_exp: 2,
  skills: ["Go", "TypeScript", "JavaScript", "Python", "PHP", "Node.js", "NestJS",
           "PostgreSQL", "MySQL", "Redis", "Docker", "Nginx", "REST APIs",
           "Prisma ORM", "React.js", "Express.js", "Git"],
};

// Pipeline stats (12 lamaran dari APPLY NOW recommendations AI analysis)
const MOCK_OVERVIEW = {
  total_applications: 9,   // 9 APPLY NOW dari analisis 2026-06-12
  this_week: 9,
  this_month: 9,
  active: 9,
  rejected: 0,
  ghosted: 0,
  interviews: 0,
  offers: 0,
  accepted: 0,
  response_rate_pct: 0,
  ghost_rate_pct: 0,
  offer_rate_pct: 0,
};

// Aplikasi sesuai top APPLY NOW dari junaidi_rahmat_analysis_2026-06-12.json
const MOCK_APPLICATIONS = [
  { id:1,  company:"Second Talent",       title:"Fullstack AI Engineer (Remote)",         status:"Wishlist", date:"2026-06-12", platform:"LinkedIn", ats:85, days:0 },
  { id:2,  company:"Practical DevSecOps", title:"Fullstack Developer",                    status:"Wishlist", date:"2026-06-12", platform:"Indeed",   ats:83, days:0 },
  { id:3,  company:"Grab",                title:"Software Engineer, Backend - Lending",   status:"Wishlist", date:"2026-06-12", platform:"LinkedIn", ats:82, days:0 },
  { id:4,  company:"PT Pronata Data Insani","title":"Backend Developer",                  status:"Wishlist", date:"2026-06-12", platform:"LinkedIn", ats:82, days:0 },
  { id:5,  company:"Epicareer",           title:"Back End Engineer",                      status:"Wishlist", date:"2026-06-12", platform:"LinkedIn", ats:80, days:0 },
  { id:6,  company:"Grab",                title:"Senior Software Engineer, Backend",      status:"Wishlist", date:"2026-06-12", platform:"LinkedIn", ats:80, days:0 },
  { id:7,  company:"High Five",           title:"Senior Backend Engineer",                status:"Wishlist", date:"2026-06-12", platform:"LinkedIn", ats:80, days:0 },
  { id:8,  company:"Kitabisa.com",        title:"Senior Fullstack Engineer",              status:"Wishlist", date:"2026-06-12", platform:"Indeed",   ats:76, days:0 },
  { id:9,  company:"StraitsX",            title:"Software Engineer, Engineering Excellence","status":"Wishlist",date:"2026-06-12",platform:"Indeed",  ats:76, days:0 },
];

// Interview funnel — akan terisi saat lamaran mulai diproses
const MOCK_FUNNEL = [
  { name:"Wishlist",        value:9,  fill:"#6366f1" },
  { name:"Preparing CV",    value:0,  fill:"#8b5cf6" },
  { name:"Applied",         value:0,  fill:"#a78bfa" },
  { name:"HR Screening",    value:0,  fill:"#c4b5fd" },
  { name:"Interview",       value:0,  fill:"#ddd6fe" },
  { name:"Offer",           value:0,  fill:"#10b981" },
];

// Source data dari master_jobs.csv (135 rows total)
const MOCK_SOURCES = [
  { platform:"LinkedIn", applications:59, responses:0, interviews:0, offers:0 },
  { platform:"Indeed",   applications:76, responses:0, interviews:0, offers:0 },
];

// Weekly scrape activity (jobs collected per week)
const MOCK_WEEKLY = [
  { week:"Jun W1 (Jun 11)", applied:80, responses:0 },
  { week:"Jun W2 (Jun 12)", applied:55, responses:0 },
];

// Skill gap dari AI analysis 2026-06-12
const MOCK_SKILL_GAP = [
  { skill:"Go",         have:95, market:85 },
  { skill:"TypeScript", have:85, market:90 },
  { skill:"NestJS",     have:80, market:75 },
  { skill:"Docker",     have:75, market:88 },
  { skill:"Kubernetes", have:20, market:72 },
  { skill:"AWS/GCP",    have:30, market:80 },
  { skill:"GraphQL",    have:40, market:65 },
  { skill:"Kafka",      have:10, market:58 },
];

const MOCK_FOLLOWUP = MOCK_APPLICATIONS.filter(a => a.status === "Applied" && a.days >= 7);

// ─── Constants ────────────────────────────────────────────────────────────────

const STATUS_ORDER = [
  "Wishlist","Preparing CV","Applied","HR Screening",
  "Technical Test","Interview","Final Interview","Offer","Accepted",
  "Rejected","Ghosted","Withdrawn",
];

const STATUS_COLORS = {
  "Wishlist":         "bg-gray-100 text-gray-600",
  "Preparing CV":     "bg-blue-100 text-blue-700",
  "Applied":          "bg-indigo-100 text-indigo-700",
  "HR Screening":     "bg-purple-100 text-purple-700",
  "Technical Test":   "bg-yellow-100 text-yellow-700",
  "Interview":        "bg-orange-100 text-orange-700",
  "Final Interview":  "bg-pink-100 text-pink-700",
  "Offer":            "bg-emerald-100 text-emerald-700",
  "Accepted":         "bg-green-100 text-green-800",
  "Rejected":         "bg-red-100 text-red-600",
  "Ghosted":          "bg-gray-200 text-gray-500",
  "Withdrawn":        "bg-slate-100 text-slate-500",
};

const PIE_COLORS = ["#6366f1","#ec4899","#f59e0b","#10b981","#ef4444","#6b7280"];

// ─── Sub-components ───────────────────────────────────────────────────────────

function MetricCard({ label, value, sub, color = "text-gray-900" }) {
  return (
    <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4">
      <p className="text-xs text-gray-400 font-medium uppercase tracking-wide mb-1">{label}</p>
      <p className={`text-3xl font-bold ${color}`}>{value}</p>
      {sub && <p className="text-xs text-gray-400 mt-1">{sub}</p>}
    </div>
  );
}

function SectionTitle({ children }) {
  return <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-3">{children}</h2>;
}

function StatusBadge({ status }) {
  const cls = STATUS_COLORS[status] || "bg-gray-100 text-gray-600";
  return (
    <span className={`inline-block px-2 py-0.5 rounded-full text-xs font-medium ${cls}`}>
      {status}
    </span>
  );
}

// ─── Tab: Overview ────────────────────────────────────────────────────────────

function OverviewTab({ data, candidate }) {
  const statusGroups = useMemo(() => {
    const groups = {};
    STATUS_ORDER.forEach(s => { groups[s] = []; });
    MOCK_APPLICATIONS.forEach(a => {
      if (groups[a.status]) groups[a.status].push(a);
    });
    return groups;
  }, []);

  const activePieData = [
    { name:"Active",   value: data.active },
    { name:"Rejected", value: data.rejected },
    { name:"Ghosted",  value: data.ghosted },
    { name:"Offered",  value: data.offers },
  ];

  return (
    <div className="space-y-6">
      {/* Metrics row */}
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <MetricCard label="Total Applied"   value={data.total_applications} sub={`${data.this_week} this week`} />
        <MetricCard label="Active"          value={data.active}            sub="in pipeline" color="text-indigo-600" />
        <MetricCard label="Response Rate"   value={`${data.response_rate_pct}%`} sub="got a reply" color="text-emerald-600" />
        <MetricCard label="Offers"          value={data.offers}            sub={`${data.offer_rate_pct}% offer rate`} color="text-green-600" />
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {/* Pie: application breakdown */}
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4">
          <SectionTitle>Application Breakdown</SectionTitle>
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie data={activePieData} cx="50%" cy="50%" outerRadius={80}
                   dataKey="value" label={({ name, value }) => `${name}: ${value}`} labelLine={false}>
                {activePieData.map((_, i) => <Cell key={i} fill={PIE_COLORS[i]} />)}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Weekly activity line */}
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4">
          <SectionTitle>Weekly Activity</SectionTitle>
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={MOCK_WEEKLY}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="week" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip />
              <Legend iconSize={10} />
              <Line type="monotone" dataKey="applied"   stroke="#6366f1" strokeWidth={2} dot={{ r:3 }} name="Applied" />
              <Line type="monotone" dataKey="responses" stroke="#10b981" strokeWidth={2} dot={{ r:3 }} name="Responses" />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Kanban-lite status board */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4">
        <SectionTitle>Pipeline Board</SectionTitle>
        <div className="overflow-x-auto">
          <div className="flex gap-3 pb-2" style={{ minWidth: "900px" }}>
            {["Applied","HR Screening","Technical Test","Interview","Final Interview","Offer","Accepted"].map(status => (
              <div key={status} className="flex-1 min-w-28">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-semibold text-gray-500">{status}</span>
                  <span className="text-xs bg-gray-100 text-gray-600 rounded-full px-1.5 py-0.5">
                    {statusGroups[status].length}
                  </span>
                </div>
                <div className="space-y-1.5">
                  {statusGroups[status].map(app => (
                    <div key={app.id} className="bg-gray-50 border border-gray-100 rounded-lg p-2">
                      <p className="text-xs font-semibold text-gray-800 leading-tight">{app.company}</p>
                      <p className="text-xs text-gray-400 leading-tight truncate">{app.title}</p>
                      <div className="flex items-center justify-between mt-1">
                        <span className="text-xs text-indigo-500 font-bold">{app.ats}</span>
                        <span className="text-xs text-gray-300">{app.days}d</span>
                      </div>
                    </div>
                  ))}
                  {statusGroups[status].length === 0 && (
                    <div className="border border-dashed border-gray-200 rounded-lg p-2 text-center text-xs text-gray-300">—</div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Tab: Analytics ───────────────────────────────────────────────────────────

function AnalyticsTab() {
  return (
    <div className="space-y-6">
      {/* Interview funnel */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4">
        <SectionTitle>Application Funnel</SectionTitle>
        <div className="space-y-1.5">
          {MOCK_FUNNEL.map((step, i) => {
            const pct = Math.round((step.value / MOCK_FUNNEL[0].value) * 100);
            return (
              <div key={step.name} className="flex items-center gap-3">
                <span className="text-xs text-gray-500 w-32 text-right">{step.name}</span>
                <div className="flex-1 bg-gray-100 rounded-full h-6 relative">
                  <div className="h-6 rounded-full flex items-center pl-2"
                       style={{ width: `${pct}%`, backgroundColor: step.fill, minWidth: "2rem" }}>
                    <span className="text-xs text-white font-semibold">{step.value}</span>
                  </div>
                </div>
                <span className="text-xs text-gray-400 w-10">{pct}%</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Source effectiveness */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4">
        <SectionTitle>Source Effectiveness</SectionTitle>
        <ResponsiveContainer width="100%" height={200}>
          <BarChart data={MOCK_SOURCES} layout="vertical">
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" horizontal={false} />
            <XAxis type="number" tick={{ fontSize: 11 }} />
            <YAxis type="category" dataKey="platform" tick={{ fontSize: 12 }} width={70} />
            <Tooltip />
            <Legend iconSize={10} />
            <Bar dataKey="applications" fill="#6366f1" name="Applied"    radius={[0,3,3,0]} />
            <Bar dataKey="responses"    fill="#a78bfa" name="Responses"  radius={[0,3,3,0]} />
            <Bar dataKey="interviews"   fill="#10b981" name="Interviews" radius={[0,3,3,0]} />
            <Bar dataKey="offers"       fill="#f59e0b" name="Offers"     radius={[0,3,3,0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Rate cards */}
      <div className="grid grid-cols-3 gap-3">
        <MetricCard label="Response Rate"  value={`${MOCK_OVERVIEW.response_rate_pct}%`} sub="applied → reply"   color="text-indigo-600" />
        <MetricCard label="Ghost Rate"     value={`${MOCK_OVERVIEW.ghost_rate_pct}%`}    sub="no reply > 30d"    color="text-red-500" />
        <MetricCard label="Offer Rate"     value={`${MOCK_OVERVIEW.offer_rate_pct}%`}    sub="applied → offer"   color="text-green-600" />
      </div>
    </div>
  );
}

// ─── Tab: ATS & Skills ────────────────────────────────────────────────────────

function ATSTab({ candidate }) {
  const scoreDistribution = useMemo(() => {
    const buckets = { "90-100":0, "80-89":0, "70-79":0, "<70":0 };
    MOCK_APPLICATIONS.forEach(a => {
      if (a.ats >= 90) buckets["90-100"]++;
      else if (a.ats >= 80) buckets["80-89"]++;
      else if (a.ats >= 70) buckets["70-79"]++;
      else buckets["<70"]++;
    });
    return Object.entries(buckets).map(([range, count]) => ({ range, count }));
  }, []);

  return (
    <div className="space-y-6">
      {/* Profile ATS card */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5">
        <div className="flex items-center gap-4">
          <div className="relative w-20 h-20">
            <svg viewBox="0 0 36 36" className="w-20 h-20 -rotate-90">
              <circle cx="18" cy="18" r="15.9" fill="none" stroke="#f3f4f6" strokeWidth="3" />
              <circle cx="18" cy="18" r="15.9" fill="none" stroke="#6366f1" strokeWidth="3"
                      strokeDasharray={`${candidate.ats_score} ${100 - candidate.ats_score}`}
                      strokeLinecap="round" />
            </svg>
            <span className="absolute inset-0 flex items-center justify-center text-lg font-bold text-indigo-600">
              {candidate.ats_score}
            </span>
          </div>
          <div>
            <p className="text-xl font-bold text-gray-900">{candidate.name}</p>
            <p className="text-sm text-gray-500">{candidate.role} · {candidate.years_exp} yrs exp</p>
            <span className="inline-block mt-1 px-2 py-0.5 bg-green-100 text-green-700 text-xs font-semibold rounded-full">
              {candidate.ats_grade} ATS Score
            </span>
          </div>
        </div>
        <div className="mt-4 flex flex-wrap gap-1.5">
          {candidate.skills.map(s => (
            <span key={s} className="px-2 py-0.5 bg-indigo-50 text-indigo-700 text-xs rounded-md font-medium">{s}</span>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {/* Score distribution */}
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4">
          <SectionTitle>ATS Score Distribution</SectionTitle>
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={scoreDistribution}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="range" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 11 }} allowDecimals={false} />
              <Tooltip />
              <Bar dataKey="count" fill="#6366f1" radius={[4,4,0,0]} name="Jobs" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Skill gap radar */}
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4">
          <SectionTitle>Skill Gap vs Market Demand</SectionTitle>
          <ResponsiveContainer width="100%" height={220}>
            <RadarChart data={MOCK_SKILL_GAP}>
              <PolarGrid />
              <PolarAngleAxis dataKey="skill" tick={{ fontSize: 10 }} />
              <Radar name="You"    dataKey="have"   stroke="#6366f1" fill="#6366f1" fillOpacity={0.35} />
              <Radar name="Market" dataKey="market" stroke="#f59e0b" fill="#f59e0b" fillOpacity={0.2} />
              <Legend iconSize={10} />
              <Tooltip />
            </RadarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Top ATS matches table */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4">
        <SectionTitle>Top ATS Matches</SectionTitle>
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-gray-100">
              <th className="text-left text-xs text-gray-400 font-medium py-1.5">Company</th>
              <th className="text-left text-xs text-gray-400 font-medium py-1.5">Role</th>
              <th className="text-left text-xs text-gray-400 font-medium py-1.5">ATS</th>
              <th className="text-left text-xs text-gray-400 font-medium py-1.5">Status</th>
            </tr>
          </thead>
          <tbody>
            {[...MOCK_APPLICATIONS].sort((a,b) => b.ats - a.ats).slice(0,8).map(app => (
              <tr key={app.id} className="border-b border-gray-50 hover:bg-gray-50">
                <td className="py-2 font-medium text-gray-800">{app.company}</td>
                <td className="py-2 text-gray-500 text-xs">{app.title}</td>
                <td className="py-2">
                  <span className={`font-bold text-sm ${app.ats >= 90 ? "text-green-600" : app.ats >= 80 ? "text-indigo-600" : "text-yellow-600"}`}>
                    {app.ats}
                  </span>
                </td>
                <td className="py-2"><StatusBadge status={app.status} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ─── Tab: Follow-ups ──────────────────────────────────────────────────────────

function FollowupTab() {
  const needsFollowup = MOCK_APPLICATIONS.filter(a => a.status === "Applied" && a.days >= 7);
  const allApps = [...MOCK_APPLICATIONS].sort((a, b) => new Date(b.date) - new Date(a.date));

  return (
    <div className="space-y-6">
      {needsFollowup.length > 0 && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4">
          <p className="text-sm font-semibold text-amber-800 mb-2">
            ⚠ {needsFollowup.length} application{needsFollowup.length > 1 ? "s" : ""} awaiting follow-up
          </p>
          <div className="space-y-2">
            {needsFollowup.map(app => (
              <div key={app.id} className="flex items-center justify-between bg-white border border-amber-100 rounded-lg p-3">
                <div>
                  <p className="text-sm font-semibold text-gray-800">{app.company}</p>
                  <p className="text-xs text-gray-500">{app.title} · Applied {app.date}</p>
                </div>
                <span className="text-xs font-bold text-amber-600 bg-amber-100 px-2 py-1 rounded-full">
                  {app.days}d waiting
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* All applications */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4">
        <SectionTitle>All Applications</SectionTitle>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100">
                {["Company","Role","Platform","Date","Days","ATS","Status"].map(h => (
                  <th key={h} className="text-left text-xs text-gray-400 font-medium py-2 pr-4">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {allApps.map(app => (
                <tr key={app.id} className="border-b border-gray-50 hover:bg-gray-50">
                  <td className="py-2 pr-4 font-medium text-gray-800">{app.company}</td>
                  <td className="py-2 pr-4 text-gray-500 text-xs max-w-32 truncate">{app.title}</td>
                  <td className="py-2 pr-4 text-xs text-gray-400">{app.platform}</td>
                  <td className="py-2 pr-4 text-xs text-gray-400">{app.date}</td>
                  <td className="py-2 pr-4 text-xs text-gray-400">{app.days}d</td>
                  <td className="py-2 pr-4">
                    <span className={`text-xs font-bold ${app.ats >= 90 ? "text-green-600" : app.ats >= 80 ? "text-indigo-600" : "text-yellow-600"}`}>
                      {app.ats}
                    </span>
                  </td>
                  <td className="py-2"><StatusBadge status={app.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

// ─── Root component ───────────────────────────────────────────────────────────

const TABS = [
  { id:"overview",  label:"Overview" },
  { id:"analytics", label:"Analytics" },
  { id:"ats",       label:"ATS & Skills" },
  { id:"followup",  label:"Follow-ups" },
];

export default function JobTrackerDashboard() {
  const [activeTab, setActiveTab] = useState("overview");

  return (
    <div className="min-h-screen bg-gray-50 font-sans">
      {/* Header */}
      <div className="bg-white border-b border-gray-100 shadow-sm sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center">
              <span className="text-white text-sm font-bold">JT</span>
            </div>
            <div>
              <p className="text-sm font-bold text-gray-900">Job Tracker</p>
              <p className="text-xs text-gray-400">Junaidi Rahmat · Bandung</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs text-gray-400">Last sync: today</span>
            <span className="inline-block w-2 h-2 rounded-full bg-green-400"></span>
          </div>
        </div>

        {/* Tabs */}
        <div className="max-w-5xl mx-auto px-4">
          <div className="flex gap-0 border-t border-gray-100">
            {TABS.map(tab => (
              <button key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-4 py-2.5 text-sm font-medium border-b-2 transition-colors ${
                  activeTab === tab.id
                    ? "border-indigo-600 text-indigo-600"
                    : "border-transparent text-gray-500 hover:text-gray-700"
                }`}>
                {tab.label}
                {tab.id === "followup" && MOCK_FOLLOWUP.length > 0 && (
                  <span className="ml-1.5 bg-amber-400 text-white text-xs rounded-full px-1.5 py-0.5">
                    {MOCK_FOLLOWUP.length}
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-5xl mx-auto px-4 py-5">
        {activeTab === "overview"  && <OverviewTab  data={MOCK_OVERVIEW} candidate={MOCK_CANDIDATE} />}
        {activeTab === "analytics" && <AnalyticsTab />}
        {activeTab === "ats"       && <ATSTab candidate={MOCK_CANDIDATE} />}
        {activeTab === "followup"  && <FollowupTab />}
      </div>
    </div>
  );
}
