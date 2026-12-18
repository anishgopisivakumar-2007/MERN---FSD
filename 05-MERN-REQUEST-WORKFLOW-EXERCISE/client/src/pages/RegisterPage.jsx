import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", password: "", age: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      await register({ ...form, age: Number(form.age) });
      navigate("/login");
    } catch (err) {
      setError(err.response?.data?.message || "Registration failed");
    } finally { setBusy(false); }
  };

  return <main className="auth">
    <h1>Create account</h1>
    <form onSubmit={submit}>
      <input placeholder="Full name" required value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
      <input type="email" placeholder="Email" required value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} />
      <input type="password" placeholder="Password (8+ characters)" minLength="8" required value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} />
      <input type="number" placeholder="Age (18+)" min="18" required value={form.age} onChange={e => setForm({ ...form, age: e.target.value })} />
      <button disabled={busy}>{busy ? "Creating..." : "Register"}</button>
    </form>
    <p className="error">{error}</p>
    <p>Already registered? <Link to="/login">Sign in</Link></p>
  </main>;
}
