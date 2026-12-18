import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "./context/AuthContext";
import ProtectedRoute from "./components/ProtectedRoute";
import PublicOnlyRoute from "./components/PublicOnlyRoute";
import RoleRoute from "./components/RoleRoute";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import DashboardPage from "./pages/DashboardPage";
import RequestsPage from "./pages/RequestsPage";
import RequestNewPage from "./pages/RequestNewPage";
import RequestDetailPage from "./pages/RequestDetailPage";
import NotAllowedPage from "./pages/NotAllowedPage";

function Home() {
  const { user, loading } = useAuth();
  if (loading) return <p>Loading...</p>;
  return <Navigate to={user ? "/dashboard" : "/login"} replace />;
}

export default function App() {
  return <AuthProvider><BrowserRouter><Routes>
    <Route path="/" element={<Home/>}/>
    <Route path="/login" element={<PublicOnlyRoute><LoginPage/></PublicOnlyRoute>}/>
    <Route path="/register" element={<PublicOnlyRoute><RegisterPage/></PublicOnlyRoute>}/>
    <Route path="/dashboard" element={<ProtectedRoute><DashboardPage/></ProtectedRoute>}/>
    <Route path="/requests" element={<ProtectedRoute><RequestsPage/></ProtectedRoute>}/>
    <Route path="/requests/new" element={<RoleRoute role="USER"><RequestNewPage/></RoleRoute>}/>
    <Route path="/requests/:id" element={<ProtectedRoute><RequestDetailPage/></ProtectedRoute>}/>
    <Route path="/not-allowed" element={<ProtectedRoute><NotAllowedPage/></ProtectedRoute>}/>
    <Route path="*" element={<main className="container"><h1>404 - Page not found</h1><a href="/dashboard">Dashboard</a></main>}/>
  </Routes></BrowserRouter></AuthProvider>;
}
