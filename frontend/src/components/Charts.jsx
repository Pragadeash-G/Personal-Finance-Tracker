import React, { useEffect, useState } from "react";
import axios from "axios";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  Tooltip,
  Legend,
  Title,
} from "chart.js";
import { Bar, Pie } from "react-chartjs-2";

// Register Chart.js components
ChartJS.register(CategoryScale, LinearScale, BarElement, ArcElement, Tooltip, Legend, Title);

const API = "http://localhost:5000";

// Palette for pie slices
const COLORS = [
  "#6366f1","#22c55e","#ef4444","#f59e0b",
  "#3b82f6","#ec4899","#14b8a6","#a855f7",
  "#f97316","#64748b",
];

export default function Charts() {
  const [monthly,  setMonthly]  = useState([]);
  const [category, setCategory] = useState([]);

  useEffect(() => {
    axios.get(`${API}/monthly-report`).then((r) => setMonthly(r.data)).catch(console.error);
    axios.get(`${API}/category-report`).then((r) => setCategory(r.data)).catch(console.error);
  }, []);

  // ── Bar chart data ──────────────────────────────────────────────────────
  const barData = {
    labels: monthly.map((m) => m.month),
    datasets: [
      {
        label: "Monthly Expenses ($)",
        data: monthly.map((m) => m.total),
        backgroundColor: "#6366f1",
        borderRadius: 6,
        hoverBackgroundColor: "#4f46e5",
      },
    ],
  };

  const barOptions = {
    responsive: true,
    plugins: {
      legend: { display: false },
      title: { display: false },
    },
    scales: {
      y: { beginAtZero: true, grid: { color: "rgba(0,0,0,0.05)" } },
      x: { grid: { display: false } },
    },
  };

  // ── Pie chart data ──────────────────────────────────────────────────────
  const pieData = {
    labels: category.map((c) => c.category),
    datasets: [
      {
        data: category.map((c) => c.total),
        backgroundColor: COLORS.slice(0, category.length),
        borderWidth: 2,
        borderColor: "#fff",
      },
    ],
  };

  const pieOptions = {
    responsive: true,
    plugins: {
      legend: { position: "bottom" },
    },
  };

  const empty = (
    <p className="text-center text-gray-400 py-12 text-sm">
      No expense data yet. Add some transactions!
    </p>
  );

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      {/* Bar chart */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-md p-6">
        <h3 className="text-base font-semibold mb-4">Monthly Expenses</h3>
        {monthly.length > 0 ? <Bar data={barData} options={barOptions} /> : empty}
      </div>

      {/* Pie chart */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-md p-6">
        <h3 className="text-base font-semibold mb-4">Spending by Category</h3>
        {category.length > 0 ? (
          <div className="max-w-xs mx-auto">
            <Pie data={pieData} options={pieOptions} />
          </div>
        ) : empty}
      </div>
    </div>
  );
}
