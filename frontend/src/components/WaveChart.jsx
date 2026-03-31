import React, { useEffect, useState, useRef } from "react";
import axios from "axios";
import {
  Chart as ChartJS,
  CategoryScale, LinearScale,
  PointElement, LineElement,
  Filler, Tooltip, Legend,
} from "chart.js";
import { Line } from "react-chartjs-2";

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Filler, Tooltip, Legend);

const API = "http://localhost:5000";

// Build a vertical gradient fill for a dataset
function makeGradient(ctx, chartArea, colorTop, colorBottom) {
  if (!chartArea) return colorTop;
  const gradient = ctx.createLinearGradient(0, chartArea.top, 0, chartArea.bottom);
  gradient.addColorStop(0,   colorTop);
  gradient.addColorStop(1,   colorBottom);
  return gradient;
}

export default function WaveChart() {
  const [data, setData] = useState([]);
  const chartRef = useRef(null);

  useEffect(() => {
    axios.get(`${API}/income-vs-expense`).then(r => setData(r.data)).catch(console.error);
  }, []);

  if (data.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-gray-300 dark:text-gray-600">
        <span className="text-5xl mb-3">〰️</span>
        <p className="text-sm">Add transactions to see your cash flow wave</p>
      </div>
    );
  }

  const labels   = data.map(d => d.month);
  const incomes  = data.map(d => d.income);
  const expenses = data.map(d => d.expense);

  const chartData = {
    labels,
    datasets: [
      {
        label: "Income",
        data: incomes,
        // Gradient fill computed at draw time
        backgroundColor: (ctx) => {
          const chart = ctx.chart;
          const { chartArea, ctx: canvasCtx } = chart;
          return makeGradient(canvasCtx, chartArea, "rgba(34,197,94,0.35)", "rgba(34,197,94,0.02)");
        },
        borderColor: "#16a34a",       // solid dark green — always visible
        borderWidth: 3,
        fill: "origin",
        tension: 0.42,
        pointRadius: 5,
        pointBackgroundColor: "#16a34a",
        pointBorderColor: "#ffffff",
        pointBorderWidth: 2,
        pointHoverRadius: 8,
        pointHoverBackgroundColor: "#16a34a",
        pointHoverBorderWidth: 3,
      },
      {
        label: "Expense",
        data: expenses,
        backgroundColor: (ctx) => {
          const chart = ctx.chart;
          const { chartArea, ctx: canvasCtx } = chart;
          return makeGradient(canvasCtx, chartArea, "rgba(239,68,68,0.30)", "rgba(239,68,68,0.02)");
        },
        borderColor: "#dc2626",       // solid dark red — always visible
        borderWidth: 3,
        fill: "origin",
        tension: 0.42,
        pointRadius: 5,
        pointBackgroundColor: "#dc2626",
        pointBorderColor: "#ffffff",
        pointBorderWidth: 2,
        pointHoverRadius: 8,
        pointHoverBackgroundColor: "#dc2626",
        pointHoverBorderWidth: 3,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: true,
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
        bodyColor:  "#cbd5e1",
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
        grid: {
          color: "rgba(148,163,184,0.12)",
          drawBorder: false,
        },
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
        ticks: {
          font: { size: 11 },
          color: "#94a3b8",
          padding: 6,
        },
        border: { display: false },
      },
    },
  };

  return (
    <div style={{ position: "relative", height: "300px" }}>
      <Line ref={chartRef} data={chartData} options={{ ...options, maintainAspectRatio: false }} />
    </div>
  );
}
