import React, { useState } from "react";
import AddTransactionForm from "../components/AddTransactionForm";
import TransactionList from "../components/TransactionList";

export default function AddTransaction() {
  const [refreshKey, setRefreshKey] = useState(0);

  return (
    <div className="space-y-8">
      <h1 className="text-2xl font-bold">Add Transaction</h1>

      {/* Form — bumps refreshKey on success so the list below updates */}
      <AddTransactionForm onSuccess={() => setRefreshKey((k) => k + 1)} />

      {/* Full transaction list */}
      <section>
        <h2 className="text-lg font-semibold mb-3">All Transactions</h2>
        <TransactionList refreshKey={refreshKey} />
      </section>
    </div>
  );
}
