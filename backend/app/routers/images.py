from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form
from sqlalchemy.orm import Session
from typing import List
import shutil
import os
from pathlib import Path
from datetime import datetime

from .. import models, schemas, auth
from ..database import get_db

router = APIRouter(prefix="/images", tags=["images"])

UPLOAD_DIR = Path("uploads/medical_images")
UPLOAD_DIR.mkdir(parents=True, exist_ok=True)

@router.post("/{patient_id}", response_model=schemas.MedicalImage)
async def upload_image(
    patient_id: int,
    file: UploadFile = File(...),
    image_type: str = Form(...),
    description: str = Form(None),
    db: Session = Depends(get_db),
    current_user: models.User = Depends(auth.get_current_user)
):
    patient = db.query(models.Patient).filter(
        models.Patient.id == patient_id,
        models.Patient.owner_id == current_user.id
    ).first()
    if not patient:
        raise HTTPException(status_code=404, detail="Patient not found")

    allowed_extensions = [".jpg", ".jpeg", ".png", ".dcm", ".dicom", ".webp"]
    file_ext = os.path.splitext(file.filename)[1].lower()
    if file_ext not in allowed_extensions:
        raise HTTPException(status_code=400, detail=f"File type not allowed: {file_ext}")

    timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
    filename = f"{patient_id}_{timestamp}_{file.filename}"
    file_path = UPLOAD_DIR / filename

    try:
        with file_path.open("wb") as buffer:
            shutil.copyfileobj(file.file, buffer)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to save file: {str(e)}")

    db_image = models.MedicalImage(
        filename=filename,
        original_filename=file.filename,
        file_path=str(file_path),
        image_type=image_type,
        description=description,
        ai_annotation="pending",
        patient_id=patient_id,
        uploaded_by=current_user.id
    )

    db.add(db_image)
    db.commit()
    db.refresh(db_image)
    return db_image

@router.get("/patient/{patient_id}", response_model=List[schemas.MedicalImage])
def get_patient_images(
    patient_id: int,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(auth.get_current_user)
):
    patient = db.query(models.Patient).filter(
        models.Patient.id == patient_id,
        models.Patient.owner_id == current_user.id
    ).first()
    if not patient:
        raise HTTPException(status_code=404, detail="Patient not found")

    images = db.query(models.MedicalImage).filter(
        models.MedicalImage.patient_id == patient_id
    ).all()
    return images

@router.delete("/{image_id}")
def delete_image(
    image_id: int,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(auth.get_current_user)
):
    image = db.query(models.MedicalImage).filter(
        models.MedicalImage.id == image_id
    ).first()
    if not image:
        raise HTTPException(status_code=404, detail="Image not found")

    patient = db.query(models.Patient).filter(
        models.Patient.id == image.patient_id,
        models.Patient.owner_id == current_user.id
    ).first()
    if not patient:
        raise HTTPException(status_code=403, detail="Not authorized")

    try:
        file_path = Path(image.file_path)
        if file_path.exists():
            file_path.unlink()
    except Exception as e:
        print(f"Error deleting file: {e}")

    db.delete(image)
    db.commit()
    return {"message": "Image deleted successfully"}
