import React, { useState } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Navbar from "./components/Navbar";
import Dashboard from "./pages/Dashboard";
import AddTransaction from "./pages/AddTransaction";
import Reports from "./pages/Reports";

export default function App() {
  // Dark mode state — toggled from Navbar
  const [dark, setDark] = useState(false);

  return (
    // Apply "dark" class to root div so Tailwind dark: variants work
    <div className={dark ? "dark" : ""}>
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 text-gray-800 dark:text-gray-100">
        <BrowserRouter>
          <Navbar dark={dark} setDark={setDark} />
          <main className="max-w-6xl mx-auto px-4 py-8">
            <Routes>
              <Route path="/"                 element={<Dashboard />} />
              <Route path="/add"              element={<AddTransaction />} />
              <Route path="/reports"          element={<Reports />} />
            </Routes>
          </main>
        </BrowserRouter>
      </div>
    </div>
  );
}
