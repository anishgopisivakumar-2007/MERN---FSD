import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { useAuth } from "../context/AuthContext";
import { validateRegister, getErrorMessage } from "../utils/validators";
export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", password: "", age: "" });
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");
    const validation = validateRegister(form);
    setErrors(validation);
    if (Object.keys(validation).length) return;
    setLoading(true);
    try {
      await register({ ...form, age: Number(form.age) });
      navigate("/login", { replace: true, state: { message: "Registration successful. Please log in." } });
    } catch (error) {
      setMessage(getErrorMessage(error));
      if (error.response?.data?.errors) {
        setErrors({ server: error.response.data.errors.join(", ") });
      }
    } finally {
      setLoading(false);
    }
  };
  return (
    <main className="container">
      <h1>Register</h1>
      {message && <p className="error">{message}</p>}
      {errors.server && <p className="error">{errors.server}</p>}
      <form onSubmit={handleSubmit}>
        {["name", "email", "password", "age"].map((field) => (
          <div key={field}>
            <label>{field[0].toUpperCase() + field.slice(1)}</label>
            <input
              type={field === "password" ? "password" : field === "age" ? "number" : "text"}
              value={form[field]}
              onChange={(e) => setForm({ ...form, [field]: e.target.value })}
            />
            {errors[field] && <p className="error">{errors[field]}</p>}
          </div>
        ))}
        <button disabled={loading}>{loading ? "Please wait..." : "Register"}</button>
      </form>
      <p>Already registered? <Link to="/login">Login</Link></p>
    </main>
  );
}