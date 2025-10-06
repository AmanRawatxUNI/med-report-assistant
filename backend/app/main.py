from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from pathlib import Path
from .database import engine
from . import models
from .routers import users, patients, images, reports, oauth

models.Base.metadata.create_all(bind=engine)

app = FastAPI(title="Medical Imaging Assistant API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:5174"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

UPLOAD_DIR = Path("uploads/medical_images")
UPLOAD_DIR.mkdir(parents=True, exist_ok=True)
app.mount("/uploads", StaticFiles(directory="uploads"), name="uploads")

app.include_router(users.router)
app.include_router(patients.router)
app.include_router(images.router)
app.include_router(reports.router)
app.include_router(oauth.router)

@app.get("/")
def root():
    return {"message": "Medical Imaging Assistant API"}
