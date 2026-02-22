from sqlalchemy import Column, Integer, String, DateTime, ForeignKey,Boolean
from datetime import datetime
from app.db.session import Base
from sqlalchemy.orm import relationship
class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, nullable=False)
    email = Column(String, unique=True, nullable=False, index=True)
    password = Column(String, nullable=True)  
    provider = Column(String, default="local")  
    provider_id = Column(String, nullable=True) 
    is_verified = Column(Boolean, default=False)
    is_two_fa_enabled = Column(Boolean, default=False)
    role = Column(String,ForeignKey("roles.id"),nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)
    assigned_tasks = relationship("Task", back_populates="assigned_to", foreign_keys='Task.assigned_to_id')
    created_tasks = relationship("Task", back_populates="created_by", foreign_keys='Task.created_by_id')