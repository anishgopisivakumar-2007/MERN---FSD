import { useState } from "react";
import { useNavigate } from "react-router";
import { useAuth } from "../context/AuthContext";
import { getErrorMessage } from "../utils/validators";
export default function DashboardPage() {
  const { user, logout, reloadProfile } = useAuth();
  const navigate = useNavigate();
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const handleLogout = async () => {
    await logout();
    navigate("/login", { replace: true });
  };
  const handleReload = async () => {
    setLoading(true);
    setMessage("");
    try {
      await reloadProfile();
      setMessage("Profile refreshed successfully");
    } catch (error) {
      setMessage(getErrorMessage(error));
    } finally {
      setLoading(false);
    }
  };
  return (
    <main className="container">
      <h1>{user?.role === "ADMIN" ? "Admin Dashboard" : "Customer Dashboard"}</h1>
      <p>Name: {user?.name}</p>
      <p>Email: {user?.email}</p>
      <p>Age: {user?.age}</p>
      <p>Role: {user?.role}</p>
      {message && <p>{message}</p>}
      <button disabled={loading} onClick={handleReload}>
        {loading ? "Please wait..." : "Reload profile"}
      </button>
      <button onClick={handleLogout}>Logout</button>
    </main>
  );
}