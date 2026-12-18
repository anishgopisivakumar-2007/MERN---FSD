import { Link } from "react-router-dom";
export default function NotAllowedPage() {
  return <main className="container"><h1>Access denied</h1><p>You do not have permission to view this page.</p><Link to="/dashboard">Dashboard</Link></main>;
}
