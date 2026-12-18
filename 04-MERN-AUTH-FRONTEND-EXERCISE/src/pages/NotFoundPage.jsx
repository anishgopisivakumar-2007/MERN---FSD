import { Link } from "react-router";
export default function NotFoundPage() {
  return <main className="container"><h1>404 - Not Found</h1><Link to="/">Go to Login</Link></main>;
}