import { useAuth } from "../context/AuthContext";
import { Link, useNavigate } from "react-router-dom";

export default function DashboardPage() {
  const { user, logout, refreshUser } = useAuth();
  const navigate = useNavigate();

  const signOut = async () => {
    try { await logout(); navigate("/login"); }
    catch { alert("Unable to logout. Try again."); }
  };

  return <main className="container">
    <h1>{user?.role === "ADMIN" ? "Admin Dashboard" : "Customer Dashboard"}</h1>
    <p>Name: {user?.name}</p>
    <p>Email: {user?.email}</p>
    <p>Age: {user?.age}</p>
    <p>Role: {user?.role}</p>
    <button onClick={refreshUser}>Reload profile</button>
    <button onClick={signOut}>Logout</button>
    <p><Link to="/requests">View loan requests</Link></p>
    {user?.role === "USER" && <Link to="/requests/new">Create new request</Link>}
  </main>;
}
