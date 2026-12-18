import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const result = await login(form);
      navigate(result.data.role === "ADMIN" ? "/dashboard" : "/dashboard");
    } catch (err) {
      setError(err.response?.data?.message || "Cannot reach the server. Please try again.");
    } finally { setBusy(false); }
  };

  return <main className="auth">
    <h1>Loan Request Workflow</h1>
    <h2>Welcome back</h2>
    <form onSubmit={submit}>
      <input type="email" placeholder="Email address" required value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} />
      <input type="password" placeholder="Password" required value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} />
      <button disabled={busy}>{busy ? "Signing in..." : "Sign in"}</button>
    </form>
    <p className="error">{error}</p>
    <p>New here? <Link to="/register">Create account</Link></p>
  </main>;
}
