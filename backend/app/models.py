from sqlalchemy import Column, Integer, String, Boolean, Text, DateTime
from datetime import datetime

from .database import Base


class Project(Base):
    __tablename__ = "projects"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(255), nullable=False)
    description = Column(Text, nullable=True)
    status = Column(String(50), nullable=False, default="Active")
    deadline = Column(String(50), nullable=True)

    # User ownership
    user_id = Column(Integer, nullable=True)


class Task(Base):
    __tablename__ = "tasks"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String(255), nullable=False)
    due_date = Column(String(50), nullable=False)
    priority = Column(String(50), nullable=False, default="Medium")
    completed = Column(Boolean, nullable=False, default=False)

    # Project relationship
    project_id = Column(Integer, nullable=True)

    # User ownership
    user_id = Column(Integer, nullable=True)


class Document(Base):
    __tablename__ = "documents"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(255), nullable=False)
    type = Column(String(50), nullable=False)
    description = Column(Text, nullable=True)
    file_path = Column(String(500), nullable=False)
    created_at = Column(
        DateTime,
        default=datetime.utcnow,
        nullable=False,
    )

    # User ownership
    user_id = Column(Integer, nullable=True)


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    email = Column(
        String(255),
        unique=True,
        index=True,
        nullable=False,
    )
    username = Column(
        String(100),
        unique=True,
        index=True,
        nullable=False,
    )
    hashed_password = Column(
        String(255),
        nullable=False,
    )
    is_active = Column(
        Boolean,
        nullable=False,
        default=True,
    )
    created_at = Column(
        DateTime,
        default=datetime.utcnow,
        nullable=False,
    )