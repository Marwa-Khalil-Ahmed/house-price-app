from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.core.config import settings
from app.services.inference import ModelService
from app.api.routes.prediction import router as prediction_router


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup: load the pickled sklearn Pipeline (preprocessing + model) once.
    app.state.model_service = ModelService(
        model_path=settings.MODEL_PATH,
        locations_path=settings.LOCATIONS_PATH,
    )
    yield
    # Shutdown: nothing to clean up for this simple service.


app = FastAPI(
    title="House Price Prediction API",
    description="Serves a scikit-learn regression pipeline trained on Indian house listings.",
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(prediction_router)
