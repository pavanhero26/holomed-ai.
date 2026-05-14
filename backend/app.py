import os
import logging
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

# Import routers
from api.health import router as health_router
from api.anatomy import router as anatomy_router
from api.tutor import router as tutor_router
from api.xray import router as xray_router
from api.notes import router as notes_router

# Ensure uploads directory exists
UPLOAD_DIR = os.path.join(os.path.dirname(__file__), "uploads")
os.makedirs(UPLOAD_DIR, exist_ok=True)

app = FastAPI(title="HoloMedAI Backend")

# CORS configuration – allow frontend dev server and any origin for flexibility
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register routers under /api prefix
app.include_router(health_router, prefix="/api")
app.include_router(anatomy_router, prefix="/api")
app.include_router(tutor_router, prefix="/api")
app.include_router(xray_router, prefix="/api")
app.include_router(notes_router, prefix="/api")

# Startup event – can be used for health checks/logging
@app.on_event("startup")
async def startup_event():
    logging.info("HoloMedAI backend starting up – routers registered.")
