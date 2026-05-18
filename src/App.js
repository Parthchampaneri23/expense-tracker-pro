import React, { useState, useEffect } from "react";
import "./App.css";

import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";

function App() {
  const [title, setTitle] = useState("");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState("Other");
  const [date, setDate] = useState("");
  const [expenses, setExpenses] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [filterCategory, setFilterCategory] = useState("All");
  const [search, setSearch] = useState("");

  const [loggedIn, setLoggedIn] = useState(
    () => localStorage.getItem("expenseTrackerLoggedIn") === "true"
  );

  const [darkMode, setDarkMode] = useState(
    () => localStorage.getItem("darkMode") === "true"
  );

  const [loginUsername, setLoginUsername] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [loginError, setLoginError] = useState("");

  const DEMO_USERNAME = "admin";
  const DEMO_PASSWORD = "tracker";

  const expenseCategories = [
    "Food",
    "Transport",
    "Shopping",
    "Bills",
    "Entertainment",
    "Other",
  ];

  const COLORS = [
    "#0ea5a4",
    "#3b82f6",
    "#f97316",
    "#8b5cf6",
    "#ef4444",
    "#14b8a6",
  ];

  const categories = ["All", ...expenseCategories];

  useEffect(() => {
    const saved = localStorage.getItem("expenses_v1");

    if (saved) {
      try {
        setExpenses(JSON.parse(saved));
      } catch {
        setExpenses([]);
      }
    }
  }, []);

  useEffect(() => {
    localStorage.setItem("expenses_v1", JSON.stringify(expenses));
  }, [expenses]);

  useEffect(() => {
    localStorage.setItem("expenseTrackerLoggedIn", String(loggedIn));
  }, [loggedIn]);

  useEffect(() => {
    localStorage.setItem("darkMode", String(darkMode));
  }, [darkMode]);

  const formatCurrency = (n) =>
    n.toLocaleString(undefined, {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    });

  const handleLogin = () => {
    if (!loginUsername || !loginPassword) {
      setLoginError("Please enter username and password");
      return;
    }

    if (
      loginUsername !== DEMO_USERNAME ||
      loginPassword !== DEMO_PASSWORD
    ) {
      setLoginError("Use admin / tracker");
      return;
    }

    setLoginError("");
    setLoggedIn(true);
  };

  const handleLogout = () => {
    setLoggedIn(false);
  };

  const resetForm = () => {
    setTitle("");
    setAmount("");
    setCategory("Other");
    setDate("");
    setEditingId(null);
  };

  const addExpense = () => {
    if (!title || !amount) return;

    if (editingId) {
      const updated = expenses.map((e) =>
        e.id === editingId
          ? {
              ...e,
              title,
              amount: Number(amount),
              category,
              date,
            }
          : e
      );

      setExpenses(updated);
      resetForm();
      return;
    }

    const newExpense = {
      id: Date.now(),
      title,
      amount: Number(amount),
      category,
      date: date || new Date().toISOString(),
    };

    setExpenses([newExpense, ...expenses]);
    resetForm();
  };

  const deleteExpense = (id) => {
    setExpenses(expenses.filter((e) => e.id !== id));
  };

  const editExpense = (id) => {
    const item = expenses.find((e) => e.id === id);

    if (!item) return;

    setTitle(item.title);
    setAmount(String(item.amount));
    setCategory(item.category);
    setDate(item.date.slice(0, 10));
    setEditingId(id);

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  const exportCSV = () => {
    const headers = ["Title", "Amount", "Category", "Date"];

    const rows = expenses.map((e) => [
      e.title,
      e.amount,
      e.category,
      e.date,
    ]);

    const csv =
      "data:text/csv;charset=utf-8," +
      [headers, ...rows].map((e) => e.join(",")).join("\n");

    const link = document.createElement("a");

    link.href = encodeURI(csv);
    link.download = "expenses.csv";

    document.body.appendChild(link);

    link.click();
  };

  const total = expenses.reduce((acc, e) => acc + e.amount, 0);

  const highest = expenses.reduce(
    (acc, e) => Math.max(acc, e.amount),
    0
  );

  const average = expenses.length ? total / expenses.length : 0;

  const chartData = expenseCategories
    .map((cat) => ({
      name: cat,
      value: expenses
        .filter((e) => e.category === cat)
        .reduce((sum, e) => sum + e.amount, 0),
    }))
    .filter((item) => item.value > 0);

  const filtered = expenses.filter((e) => {
    const matchCategory =
      filterCategory === "All"
        ? true
        : e.category === filterCategory;

    const matchSearch = e.title
      .toLowerCase()
      .includes(search.toLowerCase());

    return matchCategory && matchSearch;
  });

  if (!loggedIn) {
    return (
      <div className={`app-root ${darkMode ? "dark" : ""}`}>
        <main className="container login-layout">
          <section className="login-card">
            <div className="welcome-hero">
              <span className="badge">ExpenseFlow Pro</span>

              <h1>Professional Expense Tracker</h1>

              <p>
                Track spending, analyze expenses, and manage your
                finances with a modern dashboard.
              </p>
            </div>

            <div className="demo-credentials">
              Demo Login:
              <strong> admin </strong>
              /
              <strong> tracker </strong>
            </div>

            <div className="login-form">
              <input
                placeholder="Username"
                value={loginUsername}
                onChange={(e) => setLoginUsername(e.target.value)}
              />

              <input
                type="password"
                placeholder="Password"
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
              />

              {loginError && (
                <div className="login-error">{loginError}</div>
              )}

              <div className="form-actions">
                <button
                  className="btn primary"
                  onClick={handleLogin}
                >
                  Login
                </button>

                <button
                  className="btn"
                  onClick={() => {
                    setLoginUsername("admin");
                    setLoginPassword("tracker");
                  }}
                >
                  Demo
                </button>
              </div>
            </div>
          </section>

          <section className="login-side">
            <h2>Smart Budget Dashboard</h2>

            <p className="feature-description">
              Add expenses, filter transactions, export reports,
              and monitor your spending visually.
            </p>

            <div className="feature-hero">
              <div className="feature-box">
                <span>Total Expenses</span>
                <strong>{expenses.length}</strong>
              </div>

              <div className="feature-box">
                <span>Total Spending</span>
                <strong>{formatCurrency(total)}</strong>
              </div>
            </div>
          </section>
        </main>
      </div>
    );
  }

  return (
    <div className={`app-root ${darkMode ? "dark" : ""}`}>
      <header className="topbar">
        <h1>ExpenseFlow Pro</h1>

        <div className="top-summary">
          <div className="pill">
            Total: <strong>{formatCurrency(total)}</strong>
          </div>

          <div className="pill">
            Highest: <strong>{formatCurrency(highest)}</strong>
          </div>

          <button
            className="btn"
            onClick={() => setDarkMode(!darkMode)}
          >
            {darkMode ? "☀ Light" : "🌙 Dark"}
          </button>

          <button className="btn primary" onClick={exportCSV}>
            Export CSV
          </button>

          <button className="btn ghost" onClick={handleLogout}>
            Logout
          </button>
        </div>
      </header>

      <main className="container">
        <section className="hero-banner">
          <div>
            <h2>Track Every Rupee Smartly</h2>

            <p>
              Professional expense management dashboard with
              analytics and smart tracking.
            </p>
          </div>

          <div className="hero-stats">
            <div>
              <strong>{expenses.length}</strong>
              <span>Expenses</span>
            </div>

            <div>
              <strong>{formatCurrency(total)}</strong>
              <span>Total Spent</span>
            </div>
          </div>
        </section>

        <section className="card chart-card">
          <div className="chart-left">
            <h2>Expense Analytics</h2>

            <p>
              Visual breakdown of your spending categories.
            </p>

            <div className="chart-total">
              <span>Total Spending</span>
              <strong>{formatCurrency(total)}</strong>
            </div>
          </div>

          <div className="chart-right">
            {chartData.length === 0 ? (
              <div className="empty-state">
                <h3>No Data</h3>
                <p>Add expenses to generate chart.</p>
              </div>
            ) : (
              <ResponsiveContainer width="100%" height={320}>
                <PieChart>
                  <Pie
                    data={chartData}
                    cx="50%"
                    cy="50%"
                    outerRadius={110}
                    dataKey="value"
                    label
                  >
                    {chartData.map((entry, index) => (
                      <Cell
                        key={index}
                        fill={COLORS[index % COLORS.length]}
                      />
                    ))}
                  </Pie>

                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>
        </section>

        <section className="card form-card">
          <h2>
            {editingId ? "Update Expense" : "Add New Expense"}
          </h2>

          <div className="form-grid">
            <input
              value={title}
              placeholder="Expense title"
              onChange={(e) => setTitle(e.target.value)}
            />

            <input
              type="number"
              placeholder="Amount"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
            />

            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            >
              {expenseCategories.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>

            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
            />
          </div>

          <div className="form-actions">
            <button className="btn primary" onClick={addExpense}>
              {editingId ? "Update" : "Add Expense"}
            </button>

            <button className="btn" onClick={resetForm}>
              Clear
            </button>
          </div>
        </section>

        <section className="card filter-card">
          <div className="filters">
            <select
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
            >
              {categories.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>

            <input
              placeholder="Search expense"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </section>

        <section className="card list-card">
          <h3>Expense History</h3>

          <div className="expense-list">
            {filtered.length === 0 ? (
              <div className="empty-state">
                <h3>No Expenses Found</h3>
                <p>Add your first expense.</p>
              </div>
            ) : (
              filtered.map((item) => (
                <div className="expense-card" key={item.id}>
                  <div className="expense-info">
                    <div className="expense-title">
                      {item.title}
                    </div>

                    <div className="expense-meta">
                      {item.category} •{" "}
                      {item.date.slice(0, 10)}
                    </div>
                  </div>

                  <div className="expense-actions">
                    <div className="expense-amount">
                      {formatCurrency(item.amount)}
                    </div>

                    <button
                      className="btn ghost"
                      onClick={() => editExpense(item.id)}
                    >
                      Edit
                    </button>

                    <button
                      className="btn danger"
                      onClick={() => deleteExpense(item.id)}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>

          <div className="list-footer">
            <div>
              Average:
              <strong> {formatCurrency(average)}</strong>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}

export default App;