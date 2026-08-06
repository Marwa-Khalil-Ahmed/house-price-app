// pages/NotFoundPage.tsx
import { Link } from "react-router-dom";

export default function NotFoundPage() {
  return (
    <main className="page">
      <h1>404 — Page Not Found</h1>
      <Link to="/">Back to home</Link>
    </main>
  );
}
