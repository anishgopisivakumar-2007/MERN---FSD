import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { createRequest } from "../api/requestApi";

export default function RequestNewPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ loanType: "PERSONAL", amount: "", tenureMonths: "", purpose: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    const amount = Number(form.amount), tenure = Number(form.tenureMonths);
    if (amount < 10000 || amount > 10000000) return setError("Amount must be between 10,000 and 10,000,000");
    if (!Number.isInteger(tenure) || tenure < 6 || tenure > 360) return setError("Tenure must be between 6 and 360 months");
    if (form.purpose.trim().length < 10 || form.purpose.trim().length > 200) return setError("Purpose must contain 10–200 characters");
    setBusy(true); setError("");
    try {
      const r = await createRequest({ ...form, amount, tenureMonths: tenure, purpose: form.purpose.trim() });
      navigate(`/requests/${r.data.data._id}`, { state: { message: "Draft saved. Submit it when you are ready." } });
    } catch (e) { setError(e.response?.data?.message || "Cannot reach the server. Please try again."); }
    finally { setBusy(false); }
  };

  return <main className="container">
    <h1>New Loan Request</h1>
    <form onSubmit={submit}>
      <label>Loan type <select value={form.loanType} onChange={e => setForm({ ...form, loanType: e.target.value })}>{["HOME", "PERSONAL", "EDUCATION", "VEHICLE"].map(x => <option key={x}>{x}</option>)}</select></label>
      <label>Amount <input type="number" min="10000" max="10000000" required value={form.amount} onChange={e => setForm({ ...form, amount: e.target.value })}/></label>
      <label>Tenure (months) <input type="number" min="6" max="360" required value={form.tenureMonths} onChange={e => setForm({ ...form, tenureMonths: e.target.value })}/></label>
      <label>Purpose <textarea minLength="10" maxLength="200" required value={form.purpose} onChange={e => setForm({ ...form, purpose: e.target.value })}/></label>
      <button disabled={busy}>{busy ? "Saving..." : "Save as draft"}</button>
    </form>
    <p className="error">{error}</p>
    <Link to="/requests">Back to requests</Link>
  </main>;
}
