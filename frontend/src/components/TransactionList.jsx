import React, { useEffect, useState } from "react";
import axios from "axios";

const API = "http://localhost:5000";

// Emoji per category
const CAT_ICON = {
  Salary: "💼", Freelance: "🖥️", Investment: "📈", Business: "🏢",
  Gift: "🎁", Bonus: "🎉", Food: "🍔", Rent: "🏠", Transport: "🚗",
  Shopping: "🛍️", Health: "💊", Entertainment: "🎬", Utilities: "💡",
  Education: "📚", Travel: "✈️", Other: "📌",
};

export default function TransactionList({ limit, refreshKey }) {
  const [transactions, setTransactions] = useState([]);

  useEffect(() => {
    axios.get(`${API}/transactions`).then((r) => setTransactions(r.data)).catch(console.error);
  }, [refreshKey]);

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this transaction?")) return;
    await axios.delete(`${API}/delete/${id}`);
    setTransactions((prev) => prev.filter((t) => t.id !== id));
  };

  const displayed = limit ? transactions.slice(0, limit) : transactions;

  if (displayed.length === 0) {
    return (
      <div className="bg-white dark:bg-gray-800 rounded-3xl shadow-md p-12 text-center">
        <p className="text-5xl mb-3">🪙</p>
        <p className="text-gray-400 font-medium">No transactions yet.</p>
        <p className="text-gray-300 text-sm mt-1">Add your first income or expense above.</p>
      </div>
    );
  }

  return (
    <div className="bg-white dark:bg-gray-800 rounded-3xl shadow-md overflow-hidden">
      {/* Header */}
      <div className="px-5 py-4 border-b border-gray-100 dark:border-gray-700 flex items-center justify-between">
        <span className="font-semibold text-sm text-gray-600 dark:text-gray-300">
          {displayed.length} transaction{displayed.length !== 1 ? "s" : ""}
        </span>
      </div>

      <ul className="divide-y divide-gray-50 dark:divide-gray-700/50">
        {displayed.map((t) => {
          const isIncome = t.type === "income";
          return (
            <li
              key={t.id}
              className="flex items-center gap-4 px-5 py-4 hover:bg-gray-50 dark:hover:bg-gray-700/40 transition group"
            >
              {/* Icon bubble */}
              <div
                className={`w-11 h-11 rounded-2xl flex items-center justify-center text-xl flex-shrink-0 ${
                  isIncome
                    ? "bg-green-100 dark:bg-green-900/40"
                    : "bg-red-100 dark:bg-red-900/40"
                }`}
              >
                {CAT_ICON[t.category] || "📌"}
              </div>

              {/* Info */}
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-sm truncate">{t.category}</p>
                <p className="text-xs text-gray-400 mt-0.5">{t.date}</p>
              </div>

              {/* Type badge */}
              <span
                className={`hidden sm:inline-flex px-2.5 py-1 rounded-full text-xs font-semibold ${
                  isIncome
                    ? "bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-300"
                    : "bg-red-100 text-red-600 dark:bg-red-900/40 dark:text-red-300"
                }`}
              >
                {t.type}
              </span>

              {/* Amount */}
              <p
                className={`font-bold text-base w-28 text-right ${
                  isIncome ? "text-green-600" : "text-red-500"
                }`}
              >
                {isIncome ? "+" : "-"}${t.amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}
              </p>

              {/* Delete */}
              <button
                onClick={() => handleDelete(t.id)}
                className="opacity-0 group-hover:opacity-100 ml-1 w-8 h-8 flex items-center justify-center rounded-xl text-gray-300 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/30 transition-all"
                title="Delete"
              >
                🗑️
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
