import React, { useEffect, useState } from "react";
import axios from "axios";
import {
  Chart as ChartJS, CategoryScale, LinearScale,
  LineElement, PointElement, Filler,
} from "chart.js";
import { Line } from "react-chartjs-2";

ChartJS.register(CategoryScale, LinearScale, LineElement, PointElement, Filler);

const API = "http://localhost:5000";

// Tiny sparkline — no axes, no labels, just the wave shape
function Sparkline({ values, color }) {
  if (!values || values.length < 2) return null;
  const data = {
    labels: values.map((_, i) => i),
    datasets: [{
      data: values,
      borderColor: color,
      backgroundColor: `${color}22`,
      borderWidth: 2,
      fill: true,
      tension: 0.4,
      pointRadius: 0,
    }],
  };
  const opts = {
    responsive: true,
    animation: false,
    plugins: { legend: { display: false }, tooltip: { enabled: false } },
    scales: {
      x: { display: false },
      y: { display: false, beginAtZero: true },
    },
  };
  return (
    <div className="absolute bottom-0 right-0 w-28 h-14 opacity-60">
      <Line data={data} options={opts} />
    </div>
  );
}

function Card({ label, value, gradient, icon, sparkValues, sparkColor }) {
  const isNegative = value < 0;
  return (
    <div className={`relative overflow-hidden rounded-3xl p-6 text-white shadow-lg ${gradient}`}>
      {/* Decorative circles */}
      <div className="absolute -right-5 -top-5 w-28 h-28 rounded-full bg-white/10" />
      <div className="absolute -right-3 -bottom-8 w-36 h-36 rounded-full bg-white/10" />

      <div className="relative z-10">
        <div className="flex items-center justify-between mb-3">
          <span className="text-white/75 text-xs font-bold uppercase tracking-widest">{label}</span>
          <span className="text-2xl">{icon}</span>
        </div>
        <p className="text-3xl font-extrabold tracking-tight">
          {isNegative ? "-" : ""}${Math.abs(value).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
        </p>
        <p className="text-white/50 text-xs mt-1">All time</p>
      </div>

      {/* Sparkline overlay */}
      <Sparkline values={sparkValues} color={sparkColor} />
    </div>
  );
}

export default function SummaryCards({ refreshKey }) {
  const [summary, setSummary] = useState({ income: 0, expense: 0, balance: 0 });
  const [monthly, setMonthly] = useState([]);
  const [ivse,    setIvse]    = useState([]);

  useEffect(() => {
    axios.get(`${API}/summary`).then(r => setSummary(r.data)).catch(console.error);
    axios.get(`${API}/monthly-report`).then(r => setMonthly(r.data)).catch(console.error);
    axios.get(`${API}/income-vs-expense`).then(r => setIvse(r.data)).catch(console.error);
  }, [refreshKey]);

  // Last 6 months of data for sparklines
  const last6 = (arr) => arr.slice(-6);
  const expSpark  = last6(monthly.map(m => m.total));
  const incSpark  = last6(ivse.map(m => m.income));
  const balSpark  = last6(ivse.map(m => m.income - m.expense));

  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
      <Card
        label="Total Income"
        value={summary.income}
        gradient="bg-gradient-to-br from-emerald-400 to-green-600"
        icon="📈"
        sparkValues={incSpark}
        sparkColor="#ffffff"
      />
      <Card
        label="Total Expense"
        value={summary.expense}
        gradient="bg-gradient-to-br from-rose-400 to-red-600"
        icon="📉"
        sparkValues={expSpark}
        sparkColor="#ffffff"
      />
      <Card
        label="Balance"
        value={summary.balance}
        gradient={
          summary.balance >= 0
            ? "bg-gradient-to-br from-blue-400 to-indigo-600"
            : "bg-gradient-to-br from-orange-400 to-red-500"
        }
        icon="💳"
        sparkValues={balSpark}
        sparkColor="#ffffff"
      />
    </div>
  );
}
