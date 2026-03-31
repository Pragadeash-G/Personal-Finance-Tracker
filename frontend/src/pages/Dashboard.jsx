import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import SummaryCards from "../components/SummaryCards";
import TransactionList from "../components/TransactionList";
import WaveChart from "../components/WaveChart";
import CashFlowBar from "../components/CashFlowBar";

const API = "http://localhost:5000";

// ── Live greeting based on time of day ───────────────────────────────────────
function useGreeting() {
  const [time, setTime] = useState(new Date());
  useEffect(() => {
    const t = setInterval(() => setTime(new Date()), 60000);
    return () => clearInterval(t);
  }, []);
  const h = time.getHours();
  const greeting =
    h < 12 ? "Good morning" :
    h < 17 ? "Good afternoon" : "Good evening";
  const emoji = h < 12 ? "🌤️" : h < 17 ? "☀️" : "🌙";
  const clock = time.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  const date  = time.toLocaleDateString([], { weekday: "long", month: "long", day: "numeric" });
  return { greeting, emoji, clock, date };
}

// ── Quick-add shortcut strip ─────────────────────────────────────────────────
const QUICK = [
  { label: "Salary",        type: "income",  icon: "💼", color: "from-green-400 to-emerald-500" },
  { label: "Food",          type: "expense", icon: "🍔", color: "from-orange-400 to-amber-500"  },
  { label: "Transport",     type: "expense", icon: "🚗", color: "from-sky-400 to-blue-500"      },
  { label: "Entertainment", type: "expense", icon: "🎬", color: "from-purple-400 to-violet-500" },
  { label: "Health",        type: "expense", icon: "💊", color: "from-pink-400 to-rose-500"     },
  { label: "Shopping",      type: "expense", icon: "🛍️", color: "from-yellow-400 to-orange-400" },
];

function QuickAdd({ onAdded }) {
  const [active, setActive]   = useState(null);
  const [amount, setAmount]   = useState("");
  const [saving, setSaving]   = useState(false);
  const [flash,  setFlash]    = useState("");

  const submit = async (item) => {
    if (!amount || Number(amount) <= 0) return;
    setSaving(true);
    try {
      await axios.post(`${API}/add`, {
        amount: parseFloat(amount),
        type: item.type,
        category: item.label,
        date: new Date().toISOString().split("T")[0],
      });
      setFlash(`${item.icon} ${item.label} added!`);
      setAmount("");
      setActive(null);
      if (onAdded) onAdded();
      setTimeout(() => setFlash(""), 2500);
    } catch (e) { console.error(e); }
    finally { setSaving(false); }
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-3xl shadow-md p-5">
      <p className="text-xs font-bold uppercase tracking-widest text-gray-400 mb-4">
        ⚡ Quick Add
      </p>

      {flash && (
        <div className="mb-3 text-sm text-green-700 bg-green-50 dark:bg-green-900/30 rounded-xl px-4 py-2 font-medium">
          ✅ {flash}
        </div>
      )}

      <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 mb-4">
        {QUICK.map(item => (
          <button
            key={item.label}
            onClick={() => setActive(active?.label === item.label ? null : item)}
            className={`flex flex-col items-center gap-1 py-3 rounded-2xl text-xs font-semibold transition-all duration-200 border-2 ${
              active?.label === item.label
                ? `bg-gradient-to-br ${item.color} text-white border-transparent shadow-lg scale-105`
                : "bg-gray-50 dark:bg-gray-700 border-gray-100 dark:border-gray-600 text-gray-500 hover:scale-105 hover:border-gray-300"
            }`}
          >
            <span className="text-xl">{item.icon}</span>
            <span className="leading-tight text-center">{item.label}</span>
          </button>
        ))}
      </div>

      {/* Inline amount input when a category is selected */}
      {active && (
        <div className="flex gap-2 animate-pulse-once">
          <div className="relative flex-1">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 font-semibold text-sm">$</span>
            <input
              autoFocus
              type="number"
              min="0.01"
              step="0.01"
              placeholder="Enter amount"
              value={amount}
              onChange={e => setAmount(e.target.value)}
              onKeyDown={e => e.key === "Enter" && submit(active)}
              className="w-full pl-7 pr-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400"
            />
          </div>
          <button
            onClick={() => submit(active)}
            disabled={saving}
            className={`px-5 py-2.5 rounded-xl text-white text-sm font-bold bg-gradient-to-r ${active.color} hover:opacity-90 active:scale-95 transition-all disabled:opacity-60`}
          >
            {saving ? "…" : "Add"}
          </button>
          <button
            onClick={() => { setActive(null); setAmount(""); }}
            className="px-3 py-2.5 rounded-xl text-gray-400 hover:text-gray-600 hover:bg-gray-100 dark:hover:bg-gray-700 transition text-sm"
          >
            ✕
          </button>
        </div>
      )}
    </div>
  );
}

// ── Goal progress widget ─────────────────────────────────────────────────────
function GoalWidget({ balance }) {
  const goal    = 5000; // static demo goal
  const pct     = Math.min(100, Math.round((balance / goal) * 100));
  const positive = balance >= 0;

  return (
    <div className="bg-gradient-to-br from-violet-500 to-indigo-600 rounded-3xl shadow-md p-5 text-white">
      <div className="flex items-center justify-between mb-1">
        <p className="text-xs font-bold uppercase tracking-widest text-white/70">Savings Goal</p>
        <span className="text-lg">🎯</span>
      </div>
      <p className="text-2xl font-extrabold">${Math.max(0, balance).toLocaleString()}</p>
      <p className="text-white/60 text-xs mb-3">of ${goal.toLocaleString()} goal</p>

      <div className="h-2.5 bg-white/20 rounded-full overflow-hidden">
        <div
          className="h-full bg-white rounded-full transition-all duration-1000"
          style={{ width: `${positive ? pct : 0}%` }}
        />
      </div>
      <p className="text-white/60 text-xs mt-1.5 text-right">{positive ? pct : 0}% reached</p>
    </div>
  );
}

// ── Main Dashboard ────────────────────────────────────────────────────────────
export default function Dashboard() {
  const [refreshKey, setRefreshKey] = useState(0);
  const [balance,    setBalance]    = useState(0);
  const { greeting, emoji, clock, date } = useGreeting();

  useEffect(() => {
    axios.get(`${API}/summary`).then(r => setBalance(r.data.balance)).catch(console.error);
  }, [refreshKey]);

  const refresh = () => setRefreshKey(k => k + 1);

  return (
    <div className="space-y-7">

      {/* ── Hero header ── */}
      <div className="bg-gradient-to-r from-indigo-600 via-violet-600 to-purple-600 rounded-3xl p-6 text-white shadow-xl relative overflow-hidden">
        {/* Decorative blobs */}
        <div className="absolute -top-10 -right-10 w-48 h-48 bg-white/10 rounded-full blur-2xl" />
        <div className="absolute -bottom-12 -left-8 w-56 h-56 bg-white/5 rounded-full blur-3xl" />

        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <p className="text-white/70 text-sm font-medium">{emoji} {date}</p>
            <h1 className="text-2xl sm:text-3xl font-extrabold mt-1">{greeting}!</h1>
            <p className="text-white/60 text-sm mt-1">Here's your financial snapshot for today.</p>
          </div>
          <div className="flex items-center gap-3">
            <div className="text-right">
              <p className="text-3xl font-extrabold tabular-nums">{clock}</p>
              <p className="text-white/50 text-xs">Local time</p>
            </div>
            <Link
              to="/add"
              className="flex items-center gap-2 bg-white text-indigo-600 font-bold text-sm px-4 py-2.5 rounded-xl shadow hover:bg-indigo-50 active:scale-95 transition-all"
            >
              ➕ Add
            </Link>
          </div>
        </div>
      </div>

      {/* ── Summary cards with sparklines ── */}
      <SummaryCards refreshKey={refreshKey} />

      {/* ── Cash flow + Goal side by side ── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <CashFlowBar key={refreshKey} />
        <GoalWidget balance={balance} />
      </div>

      {/* ── Wave / Area chart ── */}
      <div className="bg-white dark:bg-gray-800 rounded-3xl shadow-md p-6">
        <div className="flex items-center justify-between mb-5">
          <div>
            <p className="font-extrabold text-base">Cash Flow Wave</p>
            <p className="text-xs text-gray-400 mt-0.5">Income vs Expense — monthly trend</p>
          </div>
          <span className="text-2xl">〰️</span>
        </div>
        <WaveChart key={refreshKey} />
      </div>

      {/* ── Quick add strip ── */}
      <QuickAdd onAdded={refresh} />

      {/* ── Recent transactions ── */}
      <section>
        <div className="flex items-center justify-between mb-3">
          <p className="text-xs font-bold uppercase tracking-widest text-gray-400">
            Recent Transactions
          </p>
          <Link to="/add" className="text-sm text-indigo-500 hover:text-indigo-600 font-semibold">
            View all →
          </Link>
        </div>
        <TransactionList limit={5} refreshKey={refreshKey} />
      </section>

    </div>
  );
}
