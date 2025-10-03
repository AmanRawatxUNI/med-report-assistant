from sqlalchemy.orm import Session
from . import models, schemas

def create_patient(db: Session, patient: schemas.PatientCreate, owner_id: int):
    db_patient = models.Patient(**patient.dict(), owner_id=owner_id)
    db.add(db_patient)
    db.commit()
    db.refresh(db_patient)
    return db_patient

def get_patients(db: Session, owner_id: int):
    return db.query(models.Patient).filter(models.Patient.owner_id == owner_id).all()

def get_patient(db: Session, patient_id: int, owner_id: int):
    return db.query(models.Patient).filter(models.Patient.id == patient_id, models.Patient.owner_id == owner_id).first()

def update_patient(db: Session, patient_id: int, owner_id: int, data: schemas.PatientUpdate):
    patient = get_patient(db, patient_id, owner_id)
    for key, value in data.dict(exclude_unset=True).items():
        setattr(patient, key, value)
    db.commit()
    db.refresh(patient)
    return patient

def delete_patient(db: Session, patient_id: int, owner_id: int):
    patient = get_patient(db, patient_id, owner_id)
    db.delete(patient)
    db.commit()
    return
