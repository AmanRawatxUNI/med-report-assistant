from sqlalchemy import Column, Integer, String, DateTime, ForeignKey, Text, Boolean, Enum, Float, JSON
from sqlalchemy.orm import relationship
from datetime import datetime
from .database import Base
import enum

class UserRole(enum.Enum):
    STUDENT = "student"
    INSTRUCTOR = "instructor"
    ADMIN = "admin"

class AnalysisStatus(enum.Enum):
    PENDING = "pending"
    PROCESSING = "processing"
    COMPLETED = "completed"
    FAILED = "failed"

class User(Base):
    __tablename__ = "users"
    
    id = Column(Integer, primary_key=True, index=True)
    email = Column(String, unique=True, index=True)
    username = Column(String, unique=True, index=True, nullable=True)
    full_name = Column(String, nullable=True)
    hashed_password = Column(String, nullable=True)
    oauth_provider = Column(String, nullable=True)  # google, github
    oauth_id = Column(String, nullable=True)
    role = Column(Enum(UserRole), default=UserRole.STUDENT)
    is_active = Column(Boolean, default=True)
    profile_image = Column(String, nullable=True)
    last_login = Column(DateTime, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    
    # Relationships
    patients = relationship("Patient", back_populates="owner", cascade="all, delete-orphan")
    reports = relationship("Report", back_populates="created_by_user")
    audit_logs = relationship("AuditLog", back_populates="user")

class Patient(Base):
    __tablename__ = "patients"
    
    id = Column(Integer, primary_key=True, index=True)
    patient_id = Column(String, unique=True, index=True)  # Hospital ID
    name = Column(String, index=True)
    age = Column(Integer, nullable=True)
    gender = Column(String, nullable=True)
    date_of_birth = Column(DateTime, nullable=True)
    contact = Column(String, nullable=True)
    emergency_contact = Column(String, nullable=True)
    medical_history = Column(Text, nullable=True)
    allergies = Column(Text, nullable=True)
    current_medications = Column(Text, nullable=True)
    insurance_info = Column(Text, nullable=True)
    owner_id = Column(Integer, ForeignKey("users.id"))
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    # Relationships
    owner = relationship("User", back_populates="patients")
    images = relationship("MedicalImage", back_populates="patient", cascade="all, delete-orphan")
    reports = relationship("Report", back_populates="patient")
    appointments = relationship("Appointment", back_populates="patient")

class MedicalImage(Base):
    __tablename__ = "medical_images"
    
    id = Column(Integer, primary_key=True, index=True)
    filename = Column(String, index=True)
    original_filename = Column(String)
    file_path = Column(String)
    file_size = Column(Integer)  # in bytes
    image_type = Column(String)  # X-ray, CT, MRI, Ultrasound
    modality = Column(String)  # CR, DR, CT, MR, US
    body_part = Column(String)  # Chest, Abdomen, Head, etc.
    view_position = Column(String)  # AP, PA, Lateral, etc.
    acquisition_date = Column(DateTime, nullable=True)
    description = Column(Text, nullable=True)
    tags = Column(String, nullable=True)  # comma-separated
    is_anonymized = Column(Boolean, default=True)
    patient_id = Column(Integer, ForeignKey("patients.id"))
    uploaded_by = Column(Integer, ForeignKey("users.id"))
    created_at = Column(DateTime, default=datetime.utcnow)
    
    # Relationships
    patient = relationship("Patient", back_populates="images")
    analyses = relationship("ImageAnalysis", back_populates="image", cascade="all, delete-orphan")
    annotations = relationship("ImageAnnotation", back_populates="image", cascade="all, delete-orphan")

class ImageAnalysis(Base):
    __tablename__ = "image_analyses"
    
    id = Column(Integer, primary_key=True, index=True)
    analysis_type = Column(String)  # ai_comprehensive, segmentation, classification
    status = Column(Enum(AnalysisStatus), default=AnalysisStatus.PENDING)
    results = Column(JSON)  # Store analysis results as JSON
    confidence_score = Column(Float)
    processing_time = Column(Float)  # in seconds
    ai_model_version = Column(String)
    error_message = Column(Text, nullable=True)
    image_id = Column(Integer, ForeignKey("medical_images.id"))
    created_at = Column(DateTime, default=datetime.utcnow)
    completed_at = Column(DateTime, nullable=True)
    
    # Relationships
    image = relationship("MedicalImage", back_populates="analyses")

class ImageAnnotation(Base):
    __tablename__ = "image_annotations"
    
    id = Column(Integer, primary_key=True, index=True)
    annotation_type = Column(String)  # manual, ai_generated
    coordinates = Column(JSON)  # Store annotation coordinates
    label = Column(String)
    description = Column(Text, nullable=True)
    confidence = Column(Float, nullable=True)
    created_by = Column(Integer, ForeignKey("users.id"))
    image_id = Column(Integer, ForeignKey("medical_images.id"))
    created_at = Column(DateTime, default=datetime.utcnow)
    
    # Relationships
    image = relationship("MedicalImage", back_populates="annotations")

class Report(Base):
    __tablename__ = "reports"
    
    id = Column(Integer, primary_key=True, index=True)
    report_id = Column(String, unique=True, index=True)
    title = Column(String)
    clinical_history = Column(Text)
    technique = Column(Text)
    findings = Column(Text)
    impression = Column(Text)
    recommendations = Column(Text)
    full_report = Column(Text)
    report_type = Column(String)  # diagnostic, screening, follow_up
    status = Column(String, default="draft")  # draft, final, amended
    ai_generated = Column(Boolean, default=False)
    ai_confidence = Column(Float, nullable=True)
    quality_score = Column(Float, nullable=True)
    patient_id = Column(Integer, ForeignKey("patients.id"))
    created_by = Column(Integer, ForeignKey("users.id"))
    reviewed_by = Column(Integer, ForeignKey("users.id"), nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    finalized_at = Column(DateTime, nullable=True)
    
    # Relationships
    patient = relationship("Patient", back_populates="reports")
    created_by_user = relationship("User", back_populates="reports", foreign_keys=[created_by])

class MedicalLiterature(Base):
    __tablename__ = "medical_literature"
    
    id = Column(Integer, primary_key=True, index=True)
    title = Column(String, index=True)
    abstract = Column(Text)
    authors = Column(String)
    journal = Column(String)
    publication_date = Column(DateTime, nullable=True)
    doi = Column(String, nullable=True)
    pmid = Column(String, nullable=True)  # PubMed ID
    keywords = Column(String, nullable=True)
    embedding_id = Column(String)  # ChromaDB ID
    category = Column(String, nullable=True)  # radiology, pathology, etc.
    impact_factor = Column(Float, nullable=True)
    citation_count = Column(Integer, default=0)
    added_by = Column(Integer, ForeignKey("users.id"))
    created_at = Column(DateTime, default=datetime.utcnow)

class Appointment(Base):
    __tablename__ = "appointments"
    
    id = Column(Integer, primary_key=True, index=True)
    appointment_date = Column(DateTime)
    appointment_type = Column(String)  # imaging, consultation, follow_up
    status = Column(String, default="scheduled")  # scheduled, completed, cancelled
    notes = Column(Text, nullable=True)
    patient_id = Column(Integer, ForeignKey("patients.id"))
    scheduled_by = Column(Integer, ForeignKey("users.id"))
    created_at = Column(DateTime, default=datetime.utcnow)
    
    # Relationships
    patient = relationship("Patient", back_populates="appointments")

class AuditLog(Base):
    __tablename__ = "audit_logs"
    
    id = Column(Integer, primary_key=True, index=True)
    action = Column(String)  # create, read, update, delete
    resource_type = Column(String)  # patient, image, report
    resource_id = Column(Integer)
    details = Column(JSON, nullable=True)
    ip_address = Column(String, nullable=True)
    user_agent = Column(String, nullable=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    timestamp = Column(DateTime, default=datetime.utcnow)
    
    # Relationships
    user = relationship("User", back_populates="audit_logs")

class SystemMetrics(Base):
    __tablename__ = "system_metrics"
    
    id = Column(Integer, primary_key=True, index=True)
    metric_name = Column(String, index=True)
    metric_value = Column(Float)
    metric_type = Column(String)  # performance, accuracy, usage
    metadata = Column(JSON, nullable=True)
    recorded_at = Column(DateTime, default=datetime.utcnow)

class Notification(Base):
    __tablename__ = "notifications"
    
    id = Column(Integer, primary_key=True, index=True)
    title = Column(String)
    message = Column(Text)
    notification_type = Column(String)  # info, warning, error, success
    is_read = Column(Boolean, default=False)
    user_id = Column(Integer, ForeignKey("users.id"))
    created_at = Column(DateTime, default=datetime.utcnow)
    read_at = Column(DateTime, nullable=True)