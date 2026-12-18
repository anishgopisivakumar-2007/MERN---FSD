import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getAllRequests, getMyRequests } from "../api/requestApi";
import { useAuth } from "../context/AuthContext";
import StatusBadge from "../components/StatusBadge";

export default function RequestsPage() {
  const { user } = useAuth();
  const [items, setItems] = useState([]);
  const [filter, setFilter] = useState("ALL");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const r = user.role === "ADMIN" ? await getAllRequests() : await getMyRequests();
      setItems(r.data.data);
      setError("");
    } catch (e) { setError(e.response?.data?.message || "Cannot reach the server. Please try again."); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const visible = items.filter(x => filter === "ALL" || x.status === filter);
  const statuses = user.role === "ADMIN" ? ["ALL", "PENDING", "APPROVED", "REJECTED", "CANCELLED"] : ["ALL", "DRAFT", "PENDING", "APPROVED", "REJECTED", "CANCELLED"];

  return <main className="container">
    <h1>Loan Requests</h1>
    <Link to="/dashboard">Dashboard</Link>
    {user.role === "USER" && <Link to="/requests/new">New request</Link>}
    <p><button onClick={load}>Reload</button></p>
    <label>Filter: <select value={filter} onChange={e => setFilter(e.target.value)}>{statuses.map(s => <option key={s}>{s}</option>)}</select></label>
    {loading ? <p>Loading requests...</p> : error ? <p className="error">{error}</p> : visible.length === 0 ? <p>No requests yet.</p> :
      <table><thead><tr><th>Loan</th><th>Amount</th><th>Tenure</th><th>Status</th>{user.role === "ADMIN" && <th>Requester</th>}<th>Created</th><th>Details</th></tr></thead>
      <tbody>{visible.map(x => <tr key={x._id}>
        <td>{x.loanType}</td><td>₹{x.amount.toLocaleString("en-IN")}</td><td>{x.tenureMonths} months</td>
        <td><StatusBadge status={x.status}/></td>
        {user.role === "ADMIN" && <td>{x.user?.name} ({x.user?.email})</td>}
        <td>{new Date(x.createdAt).toLocaleDateString()}</td>
        <td><Link to={`/requests/${x._id}`}>Open</Link></td>
      </tr>)}</tbody></table>}
  </main>;
}
