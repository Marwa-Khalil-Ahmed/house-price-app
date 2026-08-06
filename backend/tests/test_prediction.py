from fastapi.testclient import TestClient

from app.main import app

client = TestClient(app)


def test_health():
    response = client.get("/health")
    assert response.status_code == 200
    assert response.json() == {"status": "ok"}


def test_predict_happy_path():
    payload = {
        "location": "Whitefield, Bangalore",
        "carpet_area_sqft": 1200,
        "floor_num": 3,
        "bathroom": 2,
        "balcony": 1,
        "furnishing": "Semi-Furnished",
        "transaction": "Resale",
        "ownership": "Freehold",
        "facing": "East",
    }
    response = client.post("/predict", json=payload)
    assert response.status_code == 200
    body = response.json()
    assert "predicted_price" in body
    assert body["predicted_price"] > 0


def test_predict_invalid_input_returns_422():
    # Missing required fields and a negative area -> validation error
    payload = {
        "location": "Whitefield, Bangalore",
        "carpet_area_sqft": -50,  # invalid: must be > 0
    }
    response = client.post("/predict", json=payload)
    assert response.status_code == 422


def test_predict_unknown_location_falls_back_to_other():
    payload = {
        "location": "Some Made Up Place, Nowhere",
        "carpet_area_sqft": 900,
        "floor_num": 1,
        "bathroom": 1,
        "balcony": 0,
        "furnishing": "Unfurnished",
        "transaction": "Resale",
        "ownership": "Freehold",
        "facing": "North",
    }
    response = client.post("/predict", json=payload)
    assert response.status_code == 200
