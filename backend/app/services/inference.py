import joblib

from app.schemas.prediction import PredictionRequest
from app.services.preprocessing import load_known_locations, request_to_dataframe


class ModelService:
    def __init__(self, model_path: str, locations_path: str):
        self.model = joblib.load(model_path)
        self.known_locations = load_known_locations(locations_path)

    def predict(self, payload: PredictionRequest) -> float:
        df = request_to_dataframe(payload, self.known_locations)
        prediction = self.model.predict(df)[0]
        return float(prediction)
