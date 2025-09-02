from datetime import datetime
from sqlalchemy import Column, String, Integer, DateTime, ForeignKey, JSON
from sqlalchemy.orm import relationship

from app.db.base_class import Base


class Admin(Base):
    user_id = Column(String, ForeignKey("user.id"), primary_key=True)
    access_level = Column(Integer, nullable=False)
    department = Column(String, nullable=True, index=True)
    permissions = Column(JSON, nullable=True)
    last_login_time = Column(DateTime, nullable=True)
    
    # Relations
    user = relationship("User", back_populates="admin")
    tasks = relationship("AdminTask", back_populates="admin", cascade="all, delete-orphan")


class AdminTask(Base):
    id = Column(String, primary_key=True, index=True)
    admin_id = Column(String, ForeignKey("admin.user_id"), nullable=False)
    task_name = Column(String, nullable=False)
    description = Column(String, nullable=True)
    status = Column(String, nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)
    completed_at = Column(DateTime, nullable=True)
    
    # Relations
    admin = relationship("Admin", back_populates="tasks")