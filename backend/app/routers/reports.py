from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from .. import models, schemas, auth
from ..database import get_db
from ..ai_engine import ai_engine

router = APIRouter(prefix="/reports", tags=["reports"])

@router.post("/generate/{image_id}")
async def generate_report(
    image_id: int,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(auth.get_current_user)
):
    # Get image and patient data
    image = db.query(models.MedicalImage).filter(models.MedicalImage.id == image_id).first()
    if not image:
        raise HTTPException(status_code=404, detail="Image not found")
    
    patient = db.query(models.Patient).filter(models.Patient.id == image.patient_id).first()
    if not patient or patient.owner_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not authorized")
    
    # Analyze image
    analysis_results = await ai_engine.analyze_medical_image(
        image.file_path, 
        image.image_type,
        {
            "age": patient.age,
            "gender": patient.gender,
            "medical_history": patient.medical_history
        }
    )
    
    # Generate report
    report_data = await ai_engine.generate_medical_report(
        {
            "name": patient.name,
            "age": patient.age,
            "gender": patient.gender,
            "medical_history": patient.medical_history
        },
        [analysis_results]
    )
    
    # Save to database
    db_report = models.Report(
        title=f"{image.image_type} Analysis - {patient.name}",
        findings=report_data.get("findings", ""),
        impression=report_data.get("impression", ""),
        recommendations=report_data.get("recommendations", ""),
        full_report=report_data.get("full_report", ""),
        ai_generated=True,
        patient_id=patient.id,
        created_by=current_user.id
    )
    
    db.add(db_report)
    db.commit()
    db.refresh(db_report)
    
    return {
        "report": db_report,
        "analysis": analysis_results,
        "message": "Report generated successfully"
    }

@router.get("/patient/{patient_id}")
def get_patient_reports(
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
    
    reports = db.query(models.Report).filter(models.Report.patient_id == patient_id).all()
    return reports

@router.get("/")
def list_reports(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(auth.get_current_user)
):
    # Get all reports for user's patients
    reports = db.query(models.Report).join(models.Patient).filter(
        models.Patient.owner_id == current_user.id
    ).all()
    return reports