import React, { useState } from "react";
import axios from "axios";

const API = "http://localhost:5000";

const INCOME_CATEGORIES  = ["Salary", "Freelance", "Investment", "Business", "Gift", "Bonus", "Other"];
const EXPENSE_CATEGORIES = ["Food", "Rent", "Transport", "Shopping", "Health", "Entertainment", "Utilities", "Education", "Travel", "Other"];

export default function AddTransactionForm({ onSuccess }) {
  const [form, setForm] = useState({
    amount: "",
    type: "expense",
    category: "Food",
    date: new Date().toISOString().split("T")[0],
  });
  const [error,   setError]   = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  const isIncome = form.type === "income";

  // When type changes, reset category to first of that type's list
  const handleTypeChange = (type) => {
    const defaultCat = type === "income" ? INCOME_CATEGORIES[0] : EXPENSE_CATEGORIES[0];
    setForm({ ...form, type, category: defaultCat });
  };

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!form.amount || Number(form.amount) <= 0) {
      setError("Please enter a valid positive amount.");
      return;
    }

    setLoading(true);
    try {
      await axios.post(`${API}/add`, { ...form, amount: parseFloat(form.amount) });
      setSuccess(`${isIncome ? "Income" : "Expense"} added successfully!`);
      setForm({
        amount: "",
        type: form.type,
        category: isIncome ? INCOME_CATEGORIES[0] : EXPENSE_CATEGORIES[0],
        date: new Date().toISOString().split("T")[0],
      });
      if (onSuccess) onSuccess();
    } catch (err) {
      setError(err.response?.data?.error || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  const inputCls =
    "w-full rounded-xl border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-700/60 px-4 py-3 text-sm focus:outline-none focus:ring-2 transition placeholder-gray-400 " +
    (isIncome ? "focus:ring-green-400 focus:border-green-400" : "focus:ring-red-400 focus:border-red-400");

  const accentBg  = isIncome ? "from-green-500 to-emerald-600" : "from-red-500 to-rose-600";
  const accentRing = isIncome ? "ring-green-400" : "ring-red-400";

  return (
    <div className="max-w-lg mx-auto">
      {/* Card */}
      <div className="bg-white dark:bg-gray-800 rounded-3xl shadow-xl overflow-hidden">

        {/* Gradient header */}
        <div className={`bg-gradient-to-r ${accentBg} px-6 py-5`}>
          <p className="text-white/80 text-sm font-medium">New Transaction</p>
          <p className="text-white text-2xl font-bold mt-0.5">
            {isIncome ? "💚 Add Income" : "🔴 Add Expense"}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">

          {/* Banners */}
          {error   && (
            <div className="flex items-center gap-2 text-sm text-red-600 bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-800 rounded-xl px-4 py-3">
              ⚠️ {error}
            </div>
          )}
          {success && (
            <div className="flex items-center gap-2 text-sm text-green-700 bg-green-50 dark:bg-green-900/30 border border-green-200 dark:border-green-800 rounded-xl px-4 py-3">
              ✅ {success}
            </div>
          )}

          {/* Type toggle — big pill buttons */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-gray-400 mb-2">
              Transaction Type
            </label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => handleTypeChange("income")}
                className={`py-3 rounded-xl font-semibold text-sm transition-all duration-200 border-2 ${
                  isIncome
                    ? "bg-green-500 border-green-500 text-white shadow-lg shadow-green-200 dark:shadow-green-900 scale-[1.02]"
                    : "bg-white dark:bg-gray-700 border-gray-200 dark:border-gray-600 text-gray-500 hover:border-green-400 hover:text-green-500"
                }`}
              >
                📈 Income
              </button>
              <button
                type="button"
                onClick={() => handleTypeChange("expense")}
                className={`py-3 rounded-xl font-semibold text-sm transition-all duration-200 border-2 ${
                  !isIncome
                    ? "bg-red-500 border-red-500 text-white shadow-lg shadow-red-200 dark:shadow-red-900 scale-[1.02]"
                    : "bg-white dark:bg-gray-700 border-gray-200 dark:border-gray-600 text-gray-500 hover:border-red-400 hover:text-red-500"
                }`}
              >
                📉 Expense
              </button>
            </div>
          </div>

          {/* Amount */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-gray-400 mb-2">
              Amount
            </label>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 font-semibold">$</span>
              <input
                type="number"
                name="amount"
                min="0.01"
                step="0.01"
                placeholder="0.00"
                value={form.amount}
                onChange={handleChange}
                className={`${inputCls} pl-8`}
                required
              />
            </div>
          </div>

          {/* Category */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-gray-400 mb-2">
              Category
            </label>
            <div className="grid grid-cols-3 gap-2">
              {(isIncome ? INCOME_CATEGORIES : EXPENSE_CATEGORIES).map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setForm({ ...form, category: cat })}
                  className={`py-2 px-2 rounded-xl text-xs font-medium transition-all duration-150 border ${
                    form.category === cat
                      ? isIncome
                        ? "bg-green-500 border-green-500 text-white"
                        : "bg-red-500 border-red-500 text-white"
                      : "bg-gray-50 dark:bg-gray-700 border-gray-200 dark:border-gray-600 text-gray-500 hover:border-gray-400"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Date */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-gray-400 mb-2">
              Date
            </label>
            <input
              type="date"
              name="date"
              value={form.date}
              onChange={handleChange}
              className={inputCls}
              required
            />
          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={loading}
            className={`w-full bg-gradient-to-r ${accentBg} text-white font-bold py-3.5 rounded-xl shadow-md hover:opacity-90 active:scale-95 transition-all duration-200 disabled:opacity-60 text-sm tracking-wide`}
          >
            {loading ? "Saving…" : `Add ${isIncome ? "Income" : "Expense"}`}
          </button>

        </form>
      </div>
    </div>
  );
}
