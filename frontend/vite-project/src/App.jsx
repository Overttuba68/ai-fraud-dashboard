import { useCallback, useEffect, useState } from "react";

const API_URL = "http://127.0.0.1:8000";
const EMPTY_FORM = { amount: "", sender: "", receiver: "" };

async function responseMessage(response) {
  try {
    return await response.json();
  } catch {
    return null;
  }
}

function App() {
  const [transactions, setTransactions] = useState([]);
  const [form, setForm] = useState(EMPTY_FORM);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const fetchTransactions = useCallback(async () => {
    setError("");
    try {
      const response = await fetch(`${API_URL}/transactions/`);
      if (!response.ok) {
        const message = await responseMessage(response);
        throw new Error(message?.detail || message?.error || `The server returned ${response.status}.`);
      }
      const data = await response.json();
      setTransactions(data);
    } catch (err) {
      setError(`Could not load transactions. ${err.message} Is the backend running at ${API_URL}?`);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchTransactions();
  }, [fetchTransactions]);

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
    setError("");
    setNotice("");
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setNotice("");

    const amount = Number(form.amount);
    if (!Number.isFinite(amount) || amount <= 0) {
      setError("Enter an amount greater than zero.");
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch(`${API_URL}/transactions/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, amount }),
      });
      const result = await responseMessage(response);
      if (!response.ok || result?.error) {
        const message = result?.detail || result?.error;
        throw new Error(message || `The server returned ${response.status}.`);
      }

      setNotice(
        `Transaction #${result.id} saved. The demo model marked it ${result.fraudulent ? "potentially fraudulent" : "not fraudulent"}.`,
      );
      setForm(EMPTY_FORM);
      await fetchTransactions();
    } catch (err) {
      setError(`Could not add the transaction. ${err.message}`);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="dashboard">
      <header className="page-header">
        <div>
          <p className="eyebrow">TRANSACTION MONITOR</p>
          <h1>Fraud detection dashboard</h1>
          <p className="subtitle">Record a transaction and review the demo model’s result.</p>
        </div>
        <div className="record-count" aria-live="polite">
          <span>{transactions.length}</span>
          <small>records</small>
        </div>
      </header>

      <section className="panel" aria-labelledby="add-heading">
        <div className="section-heading">
          <div>
            <p className="eyebrow">NEW ENTRY</p>
            <h2 id="add-heading">Add a transaction</h2>
          </div>
          <p className="hint">The amount is sent to the local demo model.</p>
        </div>

        <form className="transaction-form" onSubmit={handleSubmit}>
          <label>
            <span>Amount</span>
            <input
              name="amount"
              type="number"
              min="0.01"
              step="0.01"
              placeholder="e.g. 125.50"
              value={form.amount}
              onChange={handleChange}
              required
            />
          </label>
          <label>
            <span>Sender</span>
            <input
              name="sender"
              type="text"
              placeholder="Sender name"
              value={form.sender}
              onChange={handleChange}
              required
            />
          </label>
          <label>
            <span>Receiver</span>
            <input
              name="receiver"
              type="text"
              placeholder="Receiver name"
              value={form.receiver}
              onChange={handleChange}
              required
            />
          </label>
          <button className="primary-button" type="submit" disabled={submitting}>
            {submitting ? "Saving…" : "Add transaction"}
          </button>
        </form>

        {error && <p className="feedback error" role="alert">{error}</p>}
        {notice && <p className="feedback success" role="status">{notice}</p>}
      </section>

      <section className="panel" aria-labelledby="transactions-heading">
        <div className="section-heading">
          <div>
            <p className="eyebrow">LATEST ACTIVITY</p>
            <h2 id="transactions-heading">Transactions</h2>
          </div>
          <button className="secondary-button" type="button" onClick={fetchTransactions} disabled={loading}>
            {loading ? "Loading…" : "Refresh list"}
          </button>
        </div>

        {error && transactions.length === 0 ? (
          <p className="empty-state">Start the backend to load the transaction list.</p>
        ) : loading ? (
          <p className="empty-state">Loading transactions…</p>
        ) : transactions.length === 0 ? (
          <p className="empty-state">No transactions yet. Add one above to get started.</p>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th scope="col">ID</th>
                  <th scope="col">Amount</th>
                  <th scope="col">Sender</th>
                  <th scope="col">Receiver</th>
                  <th scope="col">Time</th>
                  <th scope="col">Model result</th>
                </tr>
              </thead>
              <tbody>
                {transactions.map((transaction) => (
                  <tr key={transaction.id}>
                    <td className="id-cell">#{transaction.id}</td>
                    <td>{Number(transaction.amount).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
                    <td>{transaction.sender}</td>
                    <td>{transaction.receiver}</td>
                    <td>{new Date(transaction.timestamp).toLocaleString()}</td>
                    <td>
                      <span className={`badge ${transaction.is_fraud ? "badge-alert" : "badge-clear"}`}>
                        {transaction.is_fraud ? "Review" : "Clear"}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
      <p className="footnote">Demo only: an unusual amount is not proof of fraud.</p>
    </main>
  );
}

export default App;
