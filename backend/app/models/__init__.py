import datetime
import uuid
from sqlalchemy import Column, String, Integer, Float, Boolean, DateTime, ForeignKey, Text
from sqlalchemy.orm import relationship
from app.core.database import Base

class User(Base):
    __tablename__ = "users"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    email = Column(String, unique=True, index=True, nullable=False)
    hashed_password = Column(String, nullable=False)
    full_name = Column(String, nullable=False)
    organization = Column(String, nullable=True, default="")
    role = Column(String, default="student")  # student, researcher, business, admin
    plan = Column(String, default="free")     # free, student, pro
    is_active = Column(Boolean, default=True)
    is_admin = Column(Boolean, default=False)
    analyses_count = Column(Integer, default=0)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.datetime.utcnow, onupdate=datetime.datetime.utcnow)

    analyses = relationship("AnalysisSession", back_populates="owner", cascade="all, delete-orphan")
    subscriptions = relationship("Subscription", back_populates="user", cascade="all, delete-orphan")

class AnalysisSession(Base):
    __tablename__ = "analysis_sessions"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    user_id = Column(String, ForeignKey("users.id"), nullable=True, index=True)
    title = Column(String, nullable=False)
    file_name = Column(String, nullable=False)
    file_type = Column(String, nullable=False) # csv, xlsx, json
    file_size_bytes = Column(Integer, default=0)
    file_path = Column(String, nullable=False)
    cleaned_file_path = Column(String, nullable=True)
    
    row_count = Column(Integer, default=0)
    col_count = Column(Integer, default=0)
    quality_score = Column(Float, default=100.0)
    
    # JSON-encoded statistics, metadata, and history
    summary_stats = Column(Text, nullable=True)
    cleaning_history = Column(Text, nullable=True) # list of applied actions
    ai_insights = Column(Text, nullable=True)       # cached AI generated report
    
    is_ephemeral = Column(Boolean, default=False)  # Privacy-first RAM/ephemeral session
    created_at = Column(DateTime, default=datetime.datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.datetime.utcnow, onupdate=datetime.datetime.utcnow)

    owner = relationship("User", back_populates="analyses")
    chat_messages = relationship("ChatMessage", back_populates="session", cascade="all, delete-orphan")

class ChatMessage(Base):
    __tablename__ = "chat_messages"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    session_id = Column(String, ForeignKey("analysis_sessions.id"), nullable=False, index=True)
    user_id = Column(String, ForeignKey("users.id"), nullable=True)
    role = Column(String, nullable=False) # user, assistant
    content = Column(Text, nullable=False)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

    session = relationship("AnalysisSession", back_populates="chat_messages")

class Subscription(Base):
    __tablename__ = "subscriptions"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    user_id = Column(String, ForeignKey("users.id"), nullable=False, index=True)
    plan_name = Column(String, nullable=False) # student, pro
    order_id = Column(String, nullable=True)
    payment_id = Column(String, nullable=True)
    signature = Column(String, nullable=True)
    status = Column(String, default="active") # active, expired, cancelled
    amount_inr = Column(Float, default=0.0)
    billing_cycle = Column(String, default="monthly")
    created_at = Column(DateTime, default=datetime.datetime.utcnow)
    expires_at = Column(DateTime, nullable=True)

    user = relationship("User", back_populates="subscriptions")

class Visitor(Base):
    __tablename__ = "visitors"

    id = Column(String, primary_key=True) # e.g. vid_...
    first_seen_at = Column(DateTime, default=datetime.datetime.utcnow)
    last_seen_at = Column(DateTime, default=datetime.datetime.utcnow)
    total_visits = Column(Integer, default=1)
    total_time_spent_seconds = Column(Integer, default=0)
    total_uploads = Column(Integer, default=0)
    total_analyses = Column(Integer, default=0)
    device_type = Column(String, default="Desktop")
    browser = Column(String, default="Chrome")
    os = Column(String, default="macOS")
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

    sessions = relationship("VisitorSession", back_populates="visitor", cascade="all, delete-orphan")

class VisitorSession(Base):
    __tablename__ = "visitor_sessions"

    id = Column(String, primary_key=True) # e.g. sid_...
    visitor_id = Column(String, ForeignKey("visitors.id"), nullable=False, index=True)
    started_at = Column(DateTime, default=datetime.datetime.utcnow, index=True)
    ended_at = Column(DateTime, default=datetime.datetime.utcnow)
    duration_seconds = Column(Integer, default=0)
    page_views_count = Column(Integer, default=1)
    is_returning = Column(Boolean, default=False)
    initial_path = Column(String, default="/")
    last_path = Column(String, default="/")

    visitor = relationship("Visitor", back_populates="sessions")

class TelemetryEvent(Base):
    __tablename__ = "telemetry_events"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    visitor_id = Column(String, nullable=False, index=True)
    session_id = Column(String, nullable=False, index=True)
    event_type = Column(String, nullable=False, index=True) # page_view, heartbeat, file_upload, analysis_start, ai_query, report_download
    path = Column(String, nullable=True)
    file_type = Column(String, nullable=True) # csv, xlsx, xls, json
    file_name = Column(String, nullable=True)
    file_size_bytes = Column(Integer, default=0)
    row_count = Column(Integer, default=0)
    duration_seconds = Column(Integer, default=0)
    metadata_json = Column(Text, nullable=True)
    created_at = Column(DateTime, default=datetime.datetime.utcnow, index=True)
