from fastapi import APIRouter, Request

from app.schemas.prediction import PredictionRequest, PredictionResponse, HealthResponse

router = APIRouter()


@router.get("/health", response_model=HealthResponse)
def health() -> HealthResponse:
    return HealthResponse(status="ok")


@router.post("/predict", response_model=PredictionResponse)
def predict(payload: PredictionRequest, request: Request) -> PredictionResponse:
    model_service = request.app.state.model_service
    predicted_price = model_service.predict(payload)
    return PredictionResponse(predicted_price=predicted_price)
