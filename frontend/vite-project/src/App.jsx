import { useEffect, useState } from "react";

function App() {
  const [transactions, setTransactions] = useState([]);
  const [form, setForm] = useState({
    amount: "",
    sender: "",
    receiver: "",
  });

  useEffect(() => {
    fetchTransactions();
  }, []);

  const fetchTransactions = async () => {
    const res = await fetch("http://127.0.0.1:8000/transactions/");
    const data = await res.json();
    setTransactions(data);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    await fetch("http://127.0.0.1:8000/transactions/", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    setForm({ amount: "", sender: "", receiver: "" });
    fetchTransactions();
  };

  return (
    <div style={{ padding: "2rem", maxWidth: "900px", margin: "0 auto" }}>
      <h1>📊 AI Fraud Detection Dashboard</h1>

      <form onSubmit={handleSubmit}>
        <input
          type="number"
          placeholder="Amount"
          value={form.amount}
          onChange={(e) =>
            setForm({ ...form, amount: parseFloat(e.target.value) })
          }
          required
        />
        <input
          type="text"
          placeholder="Sender"
          value={form.sender}
          onChange={(e) => setForm({ ...form, sender: e.target.value })}
          required
        />
        <input
          type="text"
          placeholder="Receiver"
          value={form.receiver}
          onChange={(e) => setForm({ ...form, receiver: e.target.value })}
          required
        />
        <button type="submit">Add Transaction</button>
      </form>

      <table>
        <thead>
          <tr>
            <th>ID</th>
            <th>Amount</th>
            <th>Sender</th>
            <th>Receiver</th>
            <th>Timestamp</th>
            <th>Fraudulent</th>
          </tr>
        </thead>
        <tbody>
          {transactions.map((t) => (
            <tr key={t.id}>
              <td>{t.id}</td>
              <td>{t.amount}</td>
              <td>{t.sender}</td>
              <td>{t.receiver}</td>
              <td>{new Date(t.timestamp).toLocaleString()}</td>
              <td>{t.is_fraud ? "🚨 YES" : "✅ NO"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default App;
