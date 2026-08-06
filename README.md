# House Price Prediction — End-to-End ML Web App

An end-to-end machine learning product: a Jupyter notebook that cleans real-estate
listing data and trains a price-prediction model, a FastAPI backend that serves
that model, and a React + TypeScript frontend where a user fills in property
details and gets an estimated price back.

> ⚠️ **Important note about the dataset in this repository.** This copy of the
> project was built in an offline environment with no access to Kaggle, so
> `notebooks/data/house_prices.csv` here is a **synthetic dataset** generated
> by `notebooks/data/generate_synthetic_data.py`, built to match the columns
> and "messiness" (text prices, text areas, missing values...) of the real
> dataset. Before you submit, download the **real** dataset (see Phase 1
> below), replace the CSV, and re-run the notebook top-to-bottom so the model
> and metrics reflect real data.

## Overview

```
User fills the form (React)
        │  POST /predict
        ▼
FastAPI backend  ──loads once──▶  house_price.pkl (sklearn Pipeline)
        │
        ▼
{"predicted_price": 5250000.0}
        │
        ▼
Result page shows "₹ 52.5 Lac"
```

## Architecture Diagram

```
┌────────────────────┐        ┌──────────────────────┐        ┌────────────────────┐
│   notebooks/        │        │      backend/         │        │     frontend/       │
│  house_price_model  │  .pkl  │   FastAPI app          │  JSON  │  React + TS + Vite   │
│  .ipynb             │───────▶│   /health  /predict     │◀──────▶│  Form → Result page  │
│  (train + export)   │        │  loads model at startup │  HTTP  │                      │
└────────────────────┘        └──────────────────────┘        └────────────────────┘
```

## Tech Stack

| Layer      | Tech                                                             |
|------------|-------------------------------------------------------------------|
| Notebook   | Python, pandas, numpy, scikit-learn, matplotlib, seaborn, joblib  |
| Backend    | FastAPI, Pydantic v2, pydantic-settings, uvicorn, pytest, httpx   |
| Frontend   | React 18, TypeScript, Vite, react-router-dom                     |
| Model      | scikit-learn `Pipeline` (ColumnTransformer + Regressor), pickled |

## Project Structure

```
house-price-project/
├── notebooks/
│   ├── data/
│   │   ├── house_prices.csv              # dataset (synthetic here — replace with real Kaggle CSV)
│   │   └── generate_synthetic_data.py    # only used to build the synthetic placeholder
│   ├── house_price_model.ipynb           # Phases 1 & 2 — cleaning, EDA, training, export
│   ├── train_pipeline.py                 # same logic as a plain script (for quick re-runs)
│   ├── house_price.pkl                   # exported trained pipeline
│   ├── locations.json                    # allowed locations for the frontend dropdown
│   ├── metrics.json                      # MAE / RMSE / R² for every model tried
│   └── plots/                            # the ≥4 EDA + predicted-vs-actual plots
├── backend/
│   ├── app/
│   │   ├── main.py                       # FastAPI app, CORS, model loaded at startup (lifespan)
│   │   ├── api/routes/prediction.py      # GET /health, POST /predict
│   │   ├── core/config.py                # Settings from .env (pydantic-settings)
│   │   ├── schemas/prediction.py         # PredictionRequest / PredictionResponse
│   │   ├── services/
│   │   │   ├── preprocessing.py          # request → one-row DataFrame
│   │   │   └── inference.py              # loads .pkl, runs predict
│   │   └── utils/logging_config.py
│   ├── models/
│   │   ├── house_price.pkl               # copied from the notebook
│   │   └── locations.json
│   ├── tests/test_prediction.py
│   ├── requirements.txt
│   ├── .env.example
│   └── Dockerfile
├── frontend/
│   ├── src/
│   │   ├── api/predictionClient.ts       # fetch wrapper, base URL from VITE_API_BASE_URL
│   │   ├── components/PredictionForm.tsx
│   │   ├── pages/{HomePage,ResultPage,NotFoundPage}.tsx
│   │   ├── types/prediction.ts           # TS types mirroring the backend schema
│   │   ├── App.tsx                       # routes: / , /result , * (404)
│   │   └── main.tsx
│   ├── public/locations.json
│   ├── .env.example
│   ├── package.json
│   └── vite.config.ts
├── .gitignore
└── README.md
```

## Phase 1 — Get the Dataset

Real dataset: **House Price** by Juhi Bhojani —
https://www.kaggle.com/datasets/juhibhojani/house-price (`house_prices.csv`,
~187,000 rows).

```bash
pip install kaggle
# Get your API token: Kaggle → Settings → API → "Create New Token"
# Place kaggle.json in C:\Users\<you>\.kaggle\ (Windows) or ~/.kaggle/ (macOS/Linux)
kaggle datasets download -d juhibhojani/house-price -p notebooks/data --unzip
```

This replaces the synthetic `notebooks/data/house_prices.csv` included here.
Always run `df.columns` / `df.head()` yourself after downloading — never trust
a description over the real file.

## Backend Setup

```bash
cd backend
python -m venv .venv
source .venv/bin/activate        # Windows: .venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env
uvicorn app.main:app --reload
# open http://localhost:8000/docs
```

Run tests:

```bash
pytest
```

### Environment Variables (backend/.env)

| Variable         | Description                                  | Default                         |
|------------------|-----------------------------------------------|----------------------------------|
| `MODEL_PATH`     | Path to the pickled sklearn pipeline           | `models/house_price.pkl`         |
| `LOCATIONS_PATH` | Path to the JSON list of known locations       | `models/locations.json`          |
| `CORS_ORIGINS`   | Allowed origins for the frontend               | `["http://localhost:5173"]`      |

## Frontend Setup

```bash
cd frontend
npm install
cp .env.example .env
npm run dev
# open http://localhost:5173
```

### Environment Variables (frontend/.env)

| Variable              | Description                | Default                  |
|-----------------------|-----------------------------|---------------------------|
| `VITE_API_BASE_URL`   | Base URL of the FastAPI backend | `http://localhost:8000` |

## API Reference

### `GET /health`

```json
{ "status": "ok" }
```

### `POST /predict`

Request body:

```json
{
  "location": "Whitefield, Bangalore",
  "carpet_area_sqft": 1200,
  "floor_num": 3,
  "bathroom": 2,
  "balcony": 1,
  "furnishing": "Semi-Furnished",
  "transaction": "Resale",
  "ownership": "Freehold",
  "facing": "East"
}
```

Response:

```json
{ "predicted_price": 7670588.67 }
```

curl example:

```bash
curl -X POST http://localhost:8000/predict \
  -H "Content-Type: application/json" \
  -d '{
        "location": "Whitefield, Bangalore",
        "carpet_area_sqft": 1200,
        "floor_num": 3,
        "bathroom": 2,
        "balcony": 1,
        "furnishing": "Semi-Furnished",
        "transaction": "Resale",
        "ownership": "Freehold",
        "facing": "East"
      }'
```

## Model Metrics (on the synthetic data in this repo)

Test set, `LinearRegression` (winning model) vs. `RandomForestRegressor`:

| Model                  | MAE (₹)     | RMSE (₹)    | R²    |
|-------------------------|-------------|-------------|-------|
| **LinearRegression**    | 2,228,159   | 3,013,350   | 0.539 |
| RandomForestRegressor   | 2,329,814   | 3,172,992   | 0.489 |

5-fold cross-validation R² for the winning model: **0.537 ± 0.023**.

> These numbers come from the synthetic dataset and exist to prove the
> pipeline works end-to-end. **Re-run the notebook on the real Kaggle CSV**
> and paste the real metrics here before submitting — on real listings,
> tree-based models (Random Forest / Gradient Boosting) typically beat plain
> Linear Regression, so don't assume the same model wins.

`scikit-learn` version used to train (pin this exact version in
`backend/requirements.txt`): **1.8.0**.

## Screenshots

See `notebooks/plots/` for the 4+ EDA plots (price distribution, price vs.
area, average price by top-15 locations, price by furnishing/bathrooms) and
the predicted-vs-actual scatter plot. Add screenshots of the running form and
result page here once you run `npm run dev` locally.

## Publishing to GitHub

```bash
git init
git add .
git commit -m "House price prediction: notebook, FastAPI backend, React frontend"
git remote add origin https://github.com/<your-username>/house-price-app.git
git branch -M main
git push -u origin main
```

`.gitignore` already excludes `.venv/`, `__pycache__/`, `node_modules/`,
`dist/`, `.env`, `*.log`, and the raw dataset CSV. `house_price.pkl` is
committed since it is well under 50 MB.

## Deliverables Checklist

- [x] `notebooks/house_price_model.ipynb` — runs top-to-bottom, EDA plots,
      cleaning, 2 models compared, test metrics, model export
- [x] `backend/` — FastAPI app with `/health` + `/predict`, `.env.example`,
      pinned `requirements.txt`, passing `pytest`
- [x] `frontend/` — React form → result page, `.env.example`
- [x] `models/house_price.pkl` served by the backend, produced by the notebook
- [x] Root `README.md`
- [ ] Replace synthetic CSV with the real Kaggle dataset and re-run everything
- [ ] Public GitHub repository with clean history
- [ ] `npm install && npm run build` verified locally (needs network access)
