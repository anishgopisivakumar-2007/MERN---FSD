export default function Message({ children, error = false }) {
  if (!children) return null;
  return <p className={error ? "error" : "message"}>{children}</p>;
}
