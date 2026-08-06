// pages/ResultPage.tsx
import { Link, useLocation, Navigate } from "react-router-dom";

function formatIndianPrice(price: number): string {
  if (price >= 1e7) return `₹ ${(price / 1e7).toFixed(2)} Cr`;
  if (price >= 1e5) return `₹ ${(price / 1e5).toFixed(1)} Lac`;
  return `₹ ${price.toLocaleString("en-IN")}`;
}

export default function ResultPage() {
  const location = useLocation();
  const predictedPrice = (location.state as { predicted_price?: number } | null)
    ?.predicted_price;

  if (predictedPrice === undefined) {
    // No result in state (e.g. page refresh) -> send back to the form
    return <Navigate to="/" replace />;
  }

  return (
    <main className="page">
      <h1>Estimated Price</h1>
      <p className="predicted-price">{formatIndianPrice(predictedPrice)}</p>
      <Link to="/">Predict another property</Link>
    </main>
  );
}
