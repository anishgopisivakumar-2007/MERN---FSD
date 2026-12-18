import { useEffect, useState } from "react";
import { Link, useNavigate, useParams, useLocation } from "react-router-dom";
import { getRequest, updateRequest, submitRequest, discardRequest, cancelRequest, decideRequest } from "../api/requestApi";
import { useAuth } from "../context/AuthContext";
import StatusBadge from "../components/StatusBadge";

export default function RequestDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [item, setItem] = useState(null);
  const [form, setForm] = useState({});
  const [remarks, setRemarks] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState(location.state?.message || "");
  const [busy, setBusy] = useState(false);

  const load = async () => {
    try {
      const r = await getRequest(id);
      setItem(r.data.data);
      setForm({ loanType: r.data.data.loanType, amount: r.data.data.amount, tenureMonths: r.data.data.tenureMonths, purpose: r.data.data.purpose });
      setError("");
    } catch (e) { setError(e.response?.data?.message || "Cannot reach the server. Please try again."); }
  };

  useEffect(() => { load(); }, [id]);

  const action = async (fn, data) => {
    setBusy(true); setError(""); setMessage("");
    try {
      const r = await fn(id, data);
      setMessage(r.data.message);
      if (fn === discardRequest) return navigate("/requests", { state: { message: "Draft discarded." } });
      await load();
    } catch (e) {
      setError(e.response?.data?.message || "Cannot reach the server. Please try again.");
      if (e.response?.status === 409) await load();
      if (e.response?.status === 401) navigate("/login");
    } finally { setBusy(false); }
  };

  if (error && !item) return <main className="container"><p className="error">{error}</p><Link to="/requests">Back</Link></main>;
  if (!item) return <p>Loading request...</p>;

  return <main className="container">
    <h1>Request details</h1>
    <p className="message">{message}</p><p className="error">{error}</p>
    <p>Loan type: {item.loanType}</p><p>Amount: ₹{item.amount.toLocaleString("en-IN")}</p>
    <p>Tenure: {item.tenureMonths} months</p><p>Purpose: {item.purpose}</p>
    <p>Status: <StatusBadge status={item.status}/></p>
    <p>Created: {new Date(item.createdAt).toLocaleString()}</p>
    <p>Submitted: {item.submittedAt ? new Date(item.submittedAt).toLocaleString() : "Not submitted"}</p>
    <p>Requester: {item.user?.name} {item.user?.email}</p>
    <p>Reviewed by: {item.reviewedBy?.name || "Not reviewed"}</p>
    <p>Reviewed at: {item.reviewedAt ? new Date(item.reviewedAt).toLocaleString() : "—"}</p>
    <p>Remarks: {item.remarks || "—"}</p>

    {user.role === "USER" && item.status === "DRAFT" && <>
      <h2>Edit draft</h2>
      <form onSubmit={e => { e.preventDefault(); action(updateRequest, form); }}>
        <select value={form.loanType} onChange={e => setForm({ ...form, loanType: e.target.value })}>{["HOME","PERSONAL","EDUCATION","VEHICLE"].map(x => <option key={x}>{x}</option>)}</select>
        <input type="number" value={form.amount} onChange={e => setForm({ ...form, amount: e.target.value })}/>
        <input type="number" value={form.tenureMonths} onChange={e => setForm({ ...form, tenureMonths: e.target.value })}/>
        <textarea value={form.purpose} onChange={e => setForm({ ...form, purpose: e.target.value })}/>
        <button disabled={busy}>Save changes</button>
      </form>
      <button disabled={busy} onClick={() => { if (window.confirm("After submitting you cannot edit. Continue?")) action(submitRequest); }}>Submit request</button>
      <button disabled={busy} onClick={() => { if (window.confirm("Discard this draft?")) action(discardRequest); }}>Discard draft</button>
    </>}

    {user.role === "USER" && item.status === "PENDING" &&
      <button disabled={busy} onClick={() => { if (window.confirm("Cancel this request?")) action(cancelRequest); }}>Cancel request</button>}

    {user.role === "ADMIN" && item.status === "PENDING" && <>
      <textarea placeholder="Remarks (required for rejection)" value={remarks} onChange={e => setRemarks(e.target.value)}/>
      <button disabled={busy} onClick={() => action(decideRequest, { status: "APPROVED", remarks })}>Approve</button>
      <button disabled={busy} onClick={() => { if (remarks.trim() && window.confirm("Reject this request?")) action(decideRequest, { status: "REJECTED", remarks }); else if (!remarks.trim()) setError("Remarks are required when rejecting a request"); }}>Reject</button>
    </>}
    <p><Link to="/requests">Back to requests</Link></p>
  </main>;
}
