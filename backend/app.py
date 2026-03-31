# Flask backend for Personal Finance Tracker
from flask import Flask, request, jsonify
from flask_cors import CORS
import sqlite3
import os
from datetime import datetime

app = Flask(__name__)
CORS(app)  # Allow requests from React frontend

DB_PATH = "finance.db"

# ── Database setup ──────────────────────────────────────────────────────────

def get_db():
    """Open a database connection."""
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row  # Return rows as dicts
    return conn

def init_db():
    """Create the transactions table if it doesn't exist."""
    with get_db() as conn:
        conn.execute("""
            CREATE TABLE IF NOT EXISTS transactions (
                id       INTEGER PRIMARY KEY AUTOINCREMENT,
                amount   REAL    NOT NULL,
                type     TEXT    NOT NULL CHECK(type IN ('income', 'expense')),
                category TEXT    NOT NULL,
                date     TEXT    NOT NULL
            )
        """)
        conn.commit()

init_db()

# ── Helper ───────────────────────────────────────────────────────────────────

def row_to_dict(row):
    return dict(row)

# ── Routes ───────────────────────────────────────────────────────────────────

@app.route("/transactions", methods=["GET"])
def get_transactions():
    """Return all transactions ordered by date descending."""
    with get_db() as conn:
        rows = conn.execute(
            "SELECT * FROM transactions ORDER BY date DESC"
        ).fetchall()
    return jsonify([row_to_dict(r) for r in rows])


@app.route("/add", methods=["POST"])
def add_transaction():
    """Add a new transaction."""
    data = request.get_json()

    # Basic validation
    required = ["amount", "type", "category", "date"]
    for field in required:
        if field not in data or str(data[field]).strip() == "":
            return jsonify({"error": f"'{field}' is required"}), 400

    try:
        amount = float(data["amount"])
        if amount <= 0:
            raise ValueError
    except ValueError:
        return jsonify({"error": "Amount must be a positive number"}), 400

    tx_type = data["type"].lower()
    if tx_type not in ("income", "expense"):
        return jsonify({"error": "Type must be 'income' or 'expense'"}), 400

    with get_db() as conn:
        cursor = conn.execute(
            "INSERT INTO transactions (amount, type, category, date) VALUES (?, ?, ?, ?)",
            (amount, tx_type, data["category"].strip(), data["date"].strip()),
        )
        conn.commit()
        new_id = cursor.lastrowid

    return jsonify({"message": "Transaction added", "id": new_id}), 201


@app.route("/delete/<int:tx_id>", methods=["DELETE"])
def delete_transaction(tx_id):
    """Delete a transaction by ID."""
    with get_db() as conn:
        result = conn.execute(
            "DELETE FROM transactions WHERE id = ?", (tx_id,)
        )
        conn.commit()
        if result.rowcount == 0:
            return jsonify({"error": "Transaction not found"}), 404

    return jsonify({"message": "Transaction deleted"})


@app.route("/summary", methods=["GET"])
def get_summary():
    """Return total income, total expense, and balance."""
    with get_db() as conn:
        income = conn.execute(
            "SELECT COALESCE(SUM(amount), 0) FROM transactions WHERE type='income'"
        ).fetchone()[0]
        expense = conn.execute(
            "SELECT COALESCE(SUM(amount), 0) FROM transactions WHERE type='expense'"
        ).fetchone()[0]

    return jsonify({
        "income":  round(income, 2),
        "expense": round(expense, 2),
        "balance": round(income - expense, 2),
    })


@app.route("/monthly-report", methods=["GET"])
def monthly_report():
    """Return month-wise expense totals, e.g. [{ month: '2024-01', total: 500 }]."""
    with get_db() as conn:
        rows = conn.execute("""
            SELECT strftime('%Y-%m', date) AS month,
                   ROUND(SUM(amount), 2)   AS total
            FROM   transactions
            WHERE  type = 'expense'
            GROUP  BY month
            ORDER  BY month
        """).fetchall()

    return jsonify([row_to_dict(r) for r in rows])


@app.route("/category-report", methods=["GET"])
def category_report():
    """Return category-wise expense totals for the pie chart."""
    with get_db() as conn:
        rows = conn.execute("""
            SELECT category,
                   ROUND(SUM(amount), 2) AS total
            FROM   transactions
            WHERE  type = 'expense'
            GROUP  BY category
            ORDER  BY total DESC
        """).fetchall()

    return jsonify([row_to_dict(r) for r in rows])


@app.route("/income-vs-expense", methods=["GET"])
def income_vs_expense():
    """Month-wise income AND expense side by side for comparison chart."""
    with get_db() as conn:
        rows = conn.execute("""
            SELECT strftime('%Y-%m', date) AS month,
                   ROUND(SUM(CASE WHEN type='income'  THEN amount ELSE 0 END), 2) AS income,
                   ROUND(SUM(CASE WHEN type='expense' THEN amount ELSE 0 END), 2) AS expense
            FROM   transactions
            GROUP  BY month
            ORDER  BY month
        """).fetchall()
    return jsonify([row_to_dict(r) for r in rows])


@app.route("/top-transactions", methods=["GET"])
def top_transactions():
    """Top 5 largest expense transactions."""
    with get_db() as conn:
        rows = conn.execute("""
            SELECT id, amount, category, date
            FROM   transactions
            WHERE  type = 'expense'
            ORDER  BY amount DESC
            LIMIT  5
        """).fetchall()
    return jsonify([row_to_dict(r) for r in rows])


@app.route("/stats", methods=["GET"])
def stats():
    """Extra stats: daily avg spend, savings rate, transaction count, biggest day."""
    with get_db() as conn:
        income = conn.execute(
            "SELECT COALESCE(SUM(amount),0) FROM transactions WHERE type='income'"
        ).fetchone()[0]
        expense = conn.execute(
            "SELECT COALESCE(SUM(amount),0) FROM transactions WHERE type='expense'"
        ).fetchone()[0]
        tx_count = conn.execute("SELECT COUNT(*) FROM transactions").fetchone()[0]
        expense_days = conn.execute(
            "SELECT COUNT(DISTINCT date) FROM transactions WHERE type='expense'"
        ).fetchone()[0]
        biggest_day = conn.execute("""
            SELECT date, ROUND(SUM(amount),2) AS total
            FROM   transactions
            WHERE  type='expense'
            GROUP  BY date
            ORDER  BY total DESC
            LIMIT  1
        """).fetchone()

    daily_avg   = round(expense / expense_days, 2) if expense_days else 0
    savings_rate = round(((income - expense) / income) * 100, 1) if income else 0

    return jsonify({
        "daily_avg_spend": daily_avg,
        "savings_rate":    savings_rate,
        "tx_count":        tx_count,
        "biggest_day":     row_to_dict(biggest_day) if biggest_day else None,
    })


@app.route("/monthly-income", methods=["GET"])
def monthly_income():
    """Month-wise income totals."""
    with get_db() as conn:
        rows = conn.execute("""
            SELECT strftime('%Y-%m', date) AS month,
                   ROUND(SUM(amount), 2)   AS total
            FROM   transactions
            WHERE  type = 'income'
            GROUP  BY month
            ORDER  BY month
        """).fetchall()
    return jsonify([row_to_dict(r) for r in rows])


# ── Entry point ───────────────────────────────────────────────────────────────

if __name__ == "__main__":
    app.run(debug=True, port=5000)
