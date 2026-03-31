import React, { useEffect, useState } from "react";
import axios from "axios";
import {
  Chart as ChartJS,
  CategoryScale, LinearScale,
  BarElement, LineElement, PointElement,
  ArcElement, Tooltip, Legend, Filler,
} from "chart.js";
import { Bar, Pie, Line } from "react-chartjs-2";
import SummaryCards from "../components/SummaryCards";

ChartJS.register(
  CategoryScale, LinearScale,
  BarElement, LineElement, PointElement,
  ArcElement, Tooltip, Legend, Filler
);

const API = "http://localhost:5000";

const CAT_ICON = {
  Salary:"💼", Freelance:"🖥️", Investment:"📈", Business:"🏢",
  Gift:"🎁", Bonus:"🎉", Food:"🍔", Rent:"🏠", Transport:"🚗",
  Shopping:"🛍️", Health:"💊", Entertainment:"🎬", Utilities:"💡",
  Education:"📚", Travel:"✈️", Other:"📌",
};

const PIE_COLORS = [
  "#6366f1","#22c55e","#ef4444","#f59e0b",
  "#3b82f6","#ec4899","#14b8a6","#a855f7","#f97316","#64748b",
];

// ── Health Score gauge ────────────────────────────────────────────────────────
function HealthScore({ rate }) {
  const score = Math.min(100, Math.max(0, Math.round(rate)));
  const color =
    score >= 70 ? "#22c55e" :
    score >= 40 ? "#f59e0b" :
    score >= 10 ? "#f97316" : "#ef4444";
  const label =
    score >= 70 ? "Excellent 🌟" :
    score >= 40 ? "Good 👍" :
    score >= 10 ? "Fair ⚠️" : "Needs Work 🚨";
  const tip =
    score >= 70 ? "You're saving well. Consider investing the surplus." :
    score >= 40 ? "Decent savings. Try to push past 50% for financial freedom." :
    score >= 10 ? "You're spending most of your income. Review your top categories." :
                  "Expenses exceed or nearly match income. Cut non-essentials now.";
  const r = 54, circ = 2 * Math.PI * r, dash = (score / 100) * circ;

  return (
    <div className="bg-white dark:bg-gray-800 rounded-3xl shadow-md p-6 flex flex-col items-center text-center">
      <h3 className="text-sm font-semibold uppercase tracking-wider text-gray-400 mb-4">Financial Health Score</h3>
      <div className="relative w-36 h-36">
        <svg viewBox="0 0 120 120" className="w-full h-full -rotate-90">
          <circle cx="60" cy="60" r={r} fill="none" stroke="#e5e7eb" strokeWidth="10" />
          <circle cx="60" cy="60" r={r} fill="none" stroke={color} strokeWidth="10"
            strokeDasharray={`${dash} ${circ}`} strokeLinecap="round"
            style={{ transition: "stroke-dasharray 1s ease" }} />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-3xl font-extrabold" style={{ color }}>{score}</span>
          <span className="text-xs text-gray-400">/ 100</span>
        </div>
      </div>
      <p className="mt-3 font-bold text-lg" style={{ color }}>{label}</p>
      <p className="text-xs text-gray-400 mt-2 max-w-xs leading-relaxed">{tip}</p>
    </div>
  );
}

// ── Savings rate ring ─────────────────────────────────────────────────────────
function SavingsRing({ income, expense }) {
  const saved = Math.max(0, income - expense);
  const pct   = income > 0 ? Math.round((saved / income) * 100) : 0;
  const r = 40, circ = 2 * Math.PI * r, dash = (pct / 100) * circ;

  return (
    <div className="bg-gradient-to-br from-indigo-500 to-violet-600 rounded-3xl shadow-md p-6 text-white flex flex-col items-center text-center">
      <h3 className="text-sm font-semibold uppercase tracking-wider text-white/70 mb-4">Savings Rate</h3>
      <div className="relative w-28 h-28">
        <svg viewBox="0 0 100 100" className="w-full h-full -rotate-90">
          <circle cx="50" cy="50" r={r} fill="none" stroke="rgba(255,255,255,0.2)" strokeWidth="10" />
          <circle cx="50" cy="50" r={r} fill="none" stroke="white" strokeWidth="10"
            strokeDasharray={`${dash} ${circ}`} strokeLinecap="round" />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-2xl font-extrabold">{pct}%</span>
        </div>
      </div>
      <p className="mt-3 text-white/80 text-xs">
        You saved <span className="font-bold text-white">${saved.toLocaleString()}</span> of your income
      </p>
    </div>
  );
}

function StatCard({ icon, label, value, sub, gradient }) {
  return (
    <div className={`rounded-3xl shadow-md p-5 text-white ${gradient}`}>
      <div className="text-3xl mb-2">{icon}</div>
      <p className="text-2xl font-extrabold">{value}</p>
      <p className="text-white/80 text-sm font-medium mt-0.5">{label}</p>
      {sub && <p className="text-white/50 text-xs mt-1">{sub}</p>}
    </div>
  );
}

// ── Main page ─────────────────────────────────────────────────────────────────
export default function Reports() {
  const [summary,  setSummary]  = useState({ income: 0, expense: 0, balance: 0 });
  const [monthly,  setMonthly]  = useState([]);
  const [category, setCategory] = useState([]);
  const [ivse,     setIvse]     = useState([]);
  const [topTx,    setTopTx]    = useState([]);
  const [stats,    setStats]    = useState(null);

  useEffect(() => {
    axios.get(`${API}/summary`).then(r => setSummary(r.data)).catch(console.error);
    axios.get(`${API}/monthly-report`).then(r => setMonthly(r.data)).catch(console.error);
    axios.get(`${API}/category-report`).then(r => setCategory(r.data)).catch(console.error);
    axios.get(`${API}/income-vs-expense`).then(r => setIvse(r.data)).catch(console.error);
    axios.get(`${API}/top-transactions`).then(r => setTopTx(r.data)).catch(console.error);
    axios.get(`${API}/stats`).then(r => setStats(r.data)).catch(console.error);
  }, []);

  const savingsRate = summary.income > 0
    ? ((summary.income - summary.expense) / summary.income) * 100 : 0;

  // Canvas gradient helper — called per-dataset at draw time
  const makeGrad = (ctx, top, bottom) => {
    const { chartArea, ctx: c } = ctx.chart;
    if (!chartArea) return top;
    const g = c.createLinearGradient(0, chartArea.top, 0, chartArea.bottom);
    g.addColorStop(0, top);
    g.addColorStop(1, bottom);
    return g;
  };

  // ── Wave line chart (income vs expense) ──────────────────────────────────
  const ivseChart = {
    labels: ivse.map(m => m.month),
    datasets: [
      {
        label: "Income",
        data: ivse.map(m => m.income),
        borderColor: "#16a34a",
        backgroundColor: ctx => makeGrad(ctx, "rgba(22,163,74,0.32)", "rgba(22,163,74,0.02)"),
        borderWidth: 3,
        fill: "origin",
        tension: 0.42,
        pointRadius: 5,
        pointBackgroundColor: "#16a34a",
        pointBorderColor: "#ffffff",
        pointBorderWidth: 2,
        pointHoverRadius: 8,
        pointHoverBorderWidth: 3,
      },
      {
        label: "Expense",
        data: ivse.map(m => m.expense),
        borderColor: "#dc2626",
        backgroundColor: ctx => makeGrad(ctx, "rgba(220,38,38,0.28)", "rgba(220,38,38,0.02)"),
        borderWidth: 3,
        fill: "origin",
        tension: 0.42,
        pointRadius: 5,
        pointBackgroundColor: "#dc2626",
        pointBorderColor: "#ffffff",
        pointBorderWidth: 2,
        pointHoverRadius: 8,
        pointHoverBorderWidth: 3,
      },
    ],
  };

  const lineOpts = {
    responsive: true,
    maintainAspectRatio: false,
    interaction: { mode: "index", intersect: false },
    animation: { duration: 900, easing: "easeInOutQuart" },
    plugins: {
      legend: {
        position: "top",
        labels: {
          usePointStyle: true,
          pointStyle: "circle",
          boxWidth: 10,
          padding: 24,
          font: { size: 13, weight: "700" },
          color: "#6b7280",
        },
      },
      tooltip: {
        backgroundColor: "rgba(15,23,42,0.92)",
        titleColor: "#f1f5f9",
        bodyColor: "#cbd5e1",
        padding: 14,
        cornerRadius: 14,
        borderColor: "rgba(255,255,255,0.08)",
        borderWidth: 1,
        callbacks: {
          label: ctx =>
            ` ${ctx.dataset.label}  $${ctx.parsed.y.toLocaleString(undefined, { minimumFractionDigits: 2 })}`,
        },
      },
    },
    scales: {
      y: {
        beginAtZero: true,
        grid: { color: "rgba(148,163,184,0.12)", drawBorder: false },
        ticks: {
          callback: v => `$${v >= 1000 ? (v / 1000).toFixed(1) + "k" : v}`,
          font: { size: 11 },
          color: "#94a3b8",
          padding: 8,
        },
        border: { display: false },
      },
      x: {
        grid: { display: false },
        ticks: { font: { size: 11 }, color: "#94a3b8", padding: 6 },
        border: { display: false },
      },
    },
  };

  // ── Bar chart ─────────────────────────────────────────────────────────────
  const barChart = {
    labels: monthly.map(m => m.month),
    datasets: [{
      label: "Expenses ($)",
      data: monthly.map(m => m.total),
      backgroundColor: monthly.map((_, i) => `hsl(${240 + i * 15}, 70%, 60%)`),
      borderRadius: 8,
      hoverBackgroundColor: "#4f46e5",
    }],
  };

  const barOpts = {
    responsive: true,
    plugins: {
      legend: { display: false },
      tooltip: {
        callbacks: { label: ctx => ` $${ctx.parsed.y.toLocaleString()}` },
      },
    },
    scales: {
      y: {
        beginAtZero: true,
        grid: { color: "rgba(148,163,184,0.1)" },
        ticks: { callback: v => `$${v >= 1000 ? (v/1000).toFixed(1)+"k" : v}`, color: "#94a3b8" },
        border: { display: false },
      },
      x: { grid: { display: false }, ticks: { color: "#94a3b8" }, border: { display: false } },
    },
  };

  // ── Pie chart ─────────────────────────────────────────────────────────────
  const pieChart = {
    labels: category.map(c => c.category),
    datasets: [{
      data: category.map(c => c.total),
      backgroundColor: PIE_COLORS.slice(0, category.length),
      borderWidth: 3,
      borderColor: "#fff",
      hoverOffset: 10,
    }],
  };

  const pieOpts = {
    responsive: true,
    plugins: {
      legend: { position: "bottom", labels: { usePointStyle: true, padding: 16, font: { size: 12 } } },
      tooltip: { callbacks: { label: ctx => ` $${ctx.parsed.toLocaleString()}` } },
    },
  };

  const noData = (msg = "No data yet") => (
    <div className="flex flex-col items-center justify-center py-14 text-gray-300">
      <span className="text-4xl mb-2">📭</span>
      <p className="text-sm">{msg}</p>
    </div>
  );

  const sectionTitle = t => (
    <h2 className="text-xs font-bold uppercase tracking-widest text-gray-400 mb-4">{t}</h2>
  );

  return (
    <div className="space-y-10">

      <div>
        <h1 className="text-2xl font-extrabold">Reports</h1>
        <p className="text-gray-400 text-sm mt-0.5">Deep dive into your financial data</p>
      </div>

      <SummaryCards />

      {/* Financial Wellness row */}
      {sectionTitle("Financial Wellness")}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <HealthScore rate={savingsRate} />
        <SavingsRing income={summary.income} expense={summary.expense} />
        <StatCard
          icon="📅" label="Daily Avg Spend"
          value={stats ? `$${stats.daily_avg_spend.toLocaleString()}` : "—"}
          sub="Based on days with expenses"
          gradient="bg-gradient-to-br from-amber-400 to-orange-500"
        />
        <StatCard
          icon="🔢" label="Total Transactions"
          value={stats?.tx_count ?? "—"}
          sub={stats?.biggest_day ? `Biggest day: ${stats.biggest_day.date}` : ""}
          gradient="bg-gradient-to-br from-sky-400 to-blue-600"
        />
      </div>

      {/* Wave line chart */}
      {sectionTitle("Income vs Expense Trend")}
      <div className="bg-white dark:bg-gray-800 rounded-3xl shadow-md p-6">
        <p className="font-extrabold text-sm mb-1">Cash Flow Wave</p>
        <p className="text-xs text-gray-400 mb-5">Smooth wavelength — income vs expense month by month</p>
        {ivse.length > 0
          ? <div style={{ height: "300px" }}><Line data={ivseChart} options={lineOpts} /></div>
          : noData("Add transactions to see the trend")}
      </div>

      {/* Monthly bar + Category pie */}
      {sectionTitle("Spending Breakdown")}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white dark:bg-gray-800 rounded-3xl shadow-md p-6">
          <p className="font-semibold text-sm mb-4">Monthly Expenses</p>
          {monthly.length > 0 ? <Bar data={barChart} options={barOpts} /> : noData()}
        </div>
        <div className="bg-white dark:bg-gray-800 rounded-3xl shadow-md p-6">
          <p className="font-semibold text-sm mb-4">Category Distribution</p>
          {category.length > 0
            ? <div className="max-w-xs mx-auto"><Pie data={pieChart} options={pieOpts} /></div>
            : noData()}
        </div>
      </div>

      {/* Top categories ranked */}
      {sectionTitle("Top Spending Categories")}
      <div className="bg-white dark:bg-gray-800 rounded-3xl shadow-md p-6">
        {category.length === 0 ? noData() : (
          <div className="space-y-4">
            {category.map((c, i) => {
              const pct = Math.round((c.total / category[0].total) * 100);
              return (
                <div key={c.category} className="flex items-center gap-4">
                  <span className="w-6 text-center text-sm font-bold text-gray-300">#{i + 1}</span>
                  <span className="text-xl w-8 text-center">{CAT_ICON[c.category] || "📌"}</span>
                  <div className="flex-1">
                    <div className="flex justify-between text-sm mb-1">
                      <span className="font-medium">{c.category}</span>
                      <span className="text-gray-400">${c.total.toLocaleString()}</span>
                    </div>
                    <div className="h-2.5 bg-gray-100 dark:bg-gray-700 rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-700"
                        style={{ width: `${pct}%`, background: `hsl(${240 + i * 25}, 65%, 58%)` }}
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Top 5 biggest transactions */}
      {sectionTitle("Biggest Expenses")}
      <div className="bg-white dark:bg-gray-800 rounded-3xl shadow-md overflow-hidden">
        {topTx.length === 0 ? <div className="p-6">{noData()}</div> : (
          <ul className="divide-y divide-gray-50 dark:divide-gray-700/50">
            {topTx.map((t, i) => (
              <li key={t.id} className="flex items-center gap-4 px-6 py-4">
                <span
                  className="w-8 h-8 rounded-xl flex items-center justify-center text-white text-xs font-bold flex-shrink-0"
                  style={{ background: PIE_COLORS[i] }}
                >#{i + 1}</span>
                <span className="text-xl">{CAT_ICON[t.category] || "📌"}</span>
                <div className="flex-1">
                  <p className="font-semibold text-sm">{t.category}</p>
                  <p className="text-xs text-gray-400">{t.date}</p>
                </div>
                <p className="font-extrabold text-red-500 text-base">
                  -${t.amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                </p>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Finance tips */}
      {sectionTitle("Smart Money Tips")}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 pb-4">
        {[
          { icon: "🎯", title: "50/30/20 Rule", tip: "Spend 50% on needs, 30% on wants, and save 20% of your income every month." },
          { icon: "🚨", title: "Emergency Fund", tip: "Keep 3–6 months of expenses in a liquid savings account for unexpected events." },
          { icon: "📊", title: "Track Weekly", tip: "Reviewing your spending every week helps catch bad habits before they compound." },
        ].map(({ icon, title, tip }) => (
          <div key={title} className="bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-800 dark:to-gray-700 rounded-3xl p-5 border border-gray-100 dark:border-gray-700">
            <span className="text-3xl">{icon}</span>
            <p className="font-bold mt-3 mb-1 text-sm">{title}</p>
            <p className="text-xs text-gray-400 leading-relaxed">{tip}</p>
          </div>
        ))}
      </div>

    </div>
  );
}
