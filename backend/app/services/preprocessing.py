import json
from typing import List

import pandas as pd

from app.schemas.prediction import PredictionRequest


def load_known_locations(locations_path: str) -> List[str]:
    with open(locations_path, "r", encoding="utf-8") as f:
        return json.load(f)


def request_to_dataframe(payload: PredictionRequest, known_locations: List[str]) -> pd.DataFrame:
    location_grouped = payload.location if payload.location in known_locations else "other"

    row = {
        "carpet_area_sqft": payload.carpet_area_sqft,
        "floor_num": payload.floor_num,
        "Bathroom": payload.bathroom,
        "Balcony": payload.balcony,
        "location_grouped": location_grouped,
        "Furnishing": payload.furnishing,
        "Transaction": payload.transaction,
        "Ownership": payload.ownership,
        "facing": payload.facing,
    }
    return pd.DataFrame([row])
