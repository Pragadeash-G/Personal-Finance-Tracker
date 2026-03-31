import React, { useEffect, useState } from "react";
import axios from "axios";

const API = "http://localhost:5000";

export default function CashFlowBar() {
  const [data, setData] = useState(null);

  useEffect(() => {
    axios.get(`${API}/income-vs-expense`).then(r => {
      const months = r.data;
      if (months.length > 0) setData(months[months.length - 1]); // latest month
    }).catch(console.error);
  }, []);

  if (!data) return null;

  const { month, income, expense } = data;
  const net      = income - expense;
  const positive = net >= 0;
  const total    = income + expense || 1;
  const incPct   = Math.round((income / total) * 100);
  const expPct   = 100 - incPct;

  return (
    <div className="bg-white dark:bg-gray-800 rounded-3xl shadow-md p-5">
      <div className="flex items-center justify-between mb-3">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-gray-400">
            Cash Flow — {month}
          </p>
          <p className={`text-xl font-extrabold mt-0.5 ${positive ? "text-green-500" : "text-red-500"}`}>
            {positive ? "+" : "-"}${Math.abs(net).toLocaleString(undefined, { minimumFractionDigits: 2 })}
          </p>
        </div>
        {/* Animated pulse dot */}
        <div className="relative flex items-center justify-center w-12 h-12">
          <span className={`absolute inline-flex h-full w-full rounded-full opacity-30 animate-ping ${positive ? "bg-green-400" : "bg-red-400"}`} />
          <span className={`relative inline-flex rounded-full h-7 w-7 items-center justify-center text-white text-sm font-bold ${positive ? "bg-green-500" : "bg-red-500"}`}>
            {positive ? "↑" : "↓"}
          </span>
        </div>
      </div>

      {/* Split bar */}
      <div className="flex h-3 rounded-full overflow-hidden gap-0.5">
        <div
          className="bg-green-400 rounded-l-full transition-all duration-700"
          style={{ width: `${incPct}%` }}
          title={`Income ${incPct}%`}
        />
        <div
          className="bg-red-400 rounded-r-full transition-all duration-700"
          style={{ width: `${expPct}%` }}
          title={`Expense ${expPct}%`}
        />
      </div>
      <div className="flex justify-between text-xs text-gray-400 mt-1.5">
        <span>🟢 Income {incPct}%</span>
        <span>🔴 Expense {expPct}%</span>
      </div>
    </div>
  );
}
