// components/PredictionForm.tsx
import { useEffect, useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { fetchLocations, predictPrice } from "../api/predictionClient";
import type { PredictionRequest } from "../types/prediction";

const FURNISHING_OPTIONS = ["Furnished", "Semi-Furnished", "Unfurnished"] as const;
const TRANSACTION_OPTIONS = ["New Property", "Resale"] as const;
const OWNERSHIP_OPTIONS = ["Freehold", "Leasehold", "Co-operative Society", "Power Of Attorney"];
const FACING_OPTIONS = ["East", "West", "North", "South", "North-East", "South-West"];

const initialForm: PredictionRequest = {
  location: "",
  carpet_area_sqft: 0,
  floor_num: 0,
  bathroom: 1,
  balcony: 0,
  furnishing: "Semi-Furnished",
  transaction: "Resale",
  ownership: "Freehold",
  facing: "East",
};

export default function PredictionForm() {
  const navigate = useNavigate();
  const [locations, setLocations] = useState<string[]>([]);
  const [form, setForm] = useState<PredictionRequest>(initialForm);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);

  useEffect(() => {
    fetchLocations()
      .then(setLocations)
      .catch(() => setLocations([])); // dropdown still usable via free text fallback
  }, []);

  function validate(): boolean {
    const next: Record<string, string> = {};
    if (!form.location.trim()) next.location = "الرجاء اختيار الموقع";
    if (form.carpet_area_sqft <= 0) next.carpet_area_sqft = "المساحة يجب أن تكون أكبر من صفر";
    if (form.bathroom < 0) next.bathroom = "قيمة غير صحيحة";
    if (form.balcony < 0) next.balcony = "قيمة غير صحيحة";
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setApiError(null);
    if (!validate()) return;

    setLoading(true);
    try {
      const result = await predictPrice(form);
      navigate("/result", { state: { predicted_price: result.predicted_price } });
    } catch (err) {
      setApiError(err instanceof Error ? err.message : "حدث خطأ غير متوقع");
    } finally {
      setLoading(false);
    }
  }

  function update<K extends keyof PredictionRequest>(key: K, value: PredictionRequest[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  return (
    <form onSubmit={handleSubmit} className="prediction-form">
      <div className="field">
        <label htmlFor="location">Location</label>
        <select
          id="location"
          value={form.location}
          onChange={(e) => update("location", e.target.value)}
        >
          <option value="">-- Select a location --</option>
          {locations.map((loc) => (
            <option key={loc} value={loc}>
              {loc}
            </option>
          ))}
        </select>
        {errors.location && <span className="error">{errors.location}</span>}
      </div>

      <div className="field">
        <label htmlFor="carpet_area_sqft">Carpet Area (sqft)</label>
        <input
          id="carpet_area_sqft"
          type="number"
          min={1}
          value={form.carpet_area_sqft || ""}
          onChange={(e) => update("carpet_area_sqft", Number(e.target.value))}
        />
        {errors.carpet_area_sqft && <span className="error">{errors.carpet_area_sqft}</span>}
      </div>

      <div className="field">
        <label htmlFor="floor_num">Floor</label>
        <input
          id="floor_num"
          type="number"
          value={form.floor_num}
          onChange={(e) => update("floor_num", Number(e.target.value))}
        />
      </div>

      <div className="field">
        <label htmlFor="bathroom">Bathrooms</label>
        <input
          id="bathroom"
          type="number"
          min={0}
          value={form.bathroom}
          onChange={(e) => update("bathroom", Number(e.target.value))}
        />
        {errors.bathroom && <span className="error">{errors.bathroom}</span>}
      </div>

      <div className="field">
        <label htmlFor="balcony">Balconies</label>
        <input
          id="balcony"
          type="number"
          min={0}
          value={form.balcony}
          onChange={(e) => update("balcony", Number(e.target.value))}
        />
        {errors.balcony && <span className="error">{errors.balcony}</span>}
      </div>

      <div className="field">
        <label htmlFor="furnishing">Furnishing</label>
        <select
          id="furnishing"
          value={form.furnishing}
          onChange={(e) => update("furnishing", e.target.value as PredictionRequest["furnishing"])}
        >
          {FURNISHING_OPTIONS.map((opt) => (
            <option key={opt} value={opt}>
              {opt}
            </option>
          ))}
        </select>
      </div>

      <div className="field">
        <label htmlFor="transaction">Transaction</label>
        <select
          id="transaction"
          value={form.transaction}
          onChange={(e) => update("transaction", e.target.value as PredictionRequest["transaction"])}
        >
          {TRANSACTION_OPTIONS.map((opt) => (
            <option key={opt} value={opt}>
              {opt}
            </option>
          ))}
        </select>
      </div>

      <div className="field">
        <label htmlFor="ownership">Ownership</label>
        <select
          id="ownership"
          value={form.ownership}
          onChange={(e) => update("ownership", e.target.value)}
        >
          {OWNERSHIP_OPTIONS.map((opt) => (
            <option key={opt} value={opt}>
              {opt}
            </option>
          ))}
        </select>
      </div>

      <div className="field">
        <label htmlFor="facing">Facing</label>
        <select id="facing" value={form.facing} onChange={(e) => update("facing", e.target.value)}>
          {FACING_OPTIONS.map((opt) => (
            <option key={opt} value={opt}>
              {opt}
            </option>
          ))}
        </select>
      </div>

      {apiError && <div className="api-error">{apiError}</div>}

      <button type="submit" disabled={loading}>
        {loading ? "Predicting..." : "Predict Price"}
      </button>
    </form>
  );
}
