from fastapi import (
    APIRouter,
    Depends,
    HTTPException,
    UploadFile,
    File,
    Form,
)

from fastapi.responses import FileResponse

from pydantic import BaseModel

from sqlalchemy.orm import Session

from .database import get_db
from .models import Project, Task, Document, User
from .auth import get_current_user

from pathlib import Path
from datetime import datetime
import shutil
import mimetypes


router = APIRouter()


# =========================================================
# PATH CONFIGURATION
# =========================================================

BASE_DIR = Path(__file__).resolve().parent.parent

UPLOAD_DIR = BASE_DIR / "uploads" / "documents"

UPLOAD_DIR.mkdir(
    parents=True,
    exist_ok=True,
)


# =========================================================
# TASK SCHEMAS
# =========================================================

class TaskCreate(BaseModel):
    title: str
    due_date: str
    priority: str = "Medium"
    project_id: int | None = None


class TaskUpdate(BaseModel):
    title: str | None = None
    due_date: str | None = None
    priority: str | None = None
    completed: bool | None = None
    project_id: int | None = None


# =========================================================
# PROJECT SCHEMAS
# =========================================================

class ProjectCreate(BaseModel):
    name: str
    description: str | None = None
    status: str = "Active"
    deadline: str | None = None


class ProjectUpdate(BaseModel):
    name: str | None = None
    description: str | None = None
    status: str | None = None
    deadline: str | None = None


# =========================================================
# TASK ROUTES
# =========================================================


@router.get(
    "/tasks",
    tags=["Tasks"],
)
def get_tasks(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """
    Return only tasks belonging to the logged-in user.
    """

    return (
        db.query(Task)
        .filter(Task.user_id == current_user.id)
        .order_by(Task.id.desc())
        .all()
    )


@router.post(
    "/tasks",
    tags=["Tasks"],
)
def create_task(
    task_data: TaskCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """
    Create a task for the logged-in user.
    """

    # -----------------------------------------------------
    # Check project ownership
    # -----------------------------------------------------

    if task_data.project_id is not None:

        project = (
            db.query(Project)
            .filter(
                Project.id == task_data.project_id,
                Project.user_id == current_user.id,
            )
            .first()
        )

        if not project:
            raise HTTPException(
                status_code=404,
                detail="Project not found",
            )

    # -----------------------------------------------------
    # Create task
    # -----------------------------------------------------

    new_task = Task(
        title=task_data.title,
        due_date=task_data.due_date,
        priority=task_data.priority,
        completed=False,
        project_id=task_data.project_id,
        user_id=current_user.id,
    )

    db.add(new_task)
    db.commit()
    db.refresh(new_task)

    return new_task


@router.put(
    "/tasks/{task_id}",
    tags=["Tasks"],
)
def update_task(
    task_id: int,
    task_data: TaskUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """
    Update only a task belonging to the logged-in user.
    """

    task = (
        db.query(Task)
        .filter(
            Task.id == task_id,
            Task.user_id == current_user.id,
        )
        .first()
    )

    if not task:
        raise HTTPException(
            status_code=404,
            detail="Task not found",
        )

    # -----------------------------------------------------
    # Update fields
    # -----------------------------------------------------

    if task_data.title is not None:
        task.title = task_data.title

    if task_data.due_date is not None:
        task.due_date = task_data.due_date

    if task_data.priority is not None:
        task.priority = task_data.priority

    if task_data.completed is not None:
        task.completed = task_data.completed

    # -----------------------------------------------------
    # Update project
    # -----------------------------------------------------

    if task_data.project_id is not None:

        project = (
            db.query(Project)
            .filter(
                Project.id == task_data.project_id,
                Project.user_id == current_user.id,
            )
            .first()
        )

        if not project:
            raise HTTPException(
                status_code=404,
                detail="Project not found",
            )

        task.project_id = task_data.project_id

    db.commit()
    db.refresh(task)

    return task


@router.delete(
    "/tasks/{task_id}",
    tags=["Tasks"],
)
def delete_task(
    task_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """
    Delete only a task belonging to the logged-in user.
    """

    task = (
        db.query(Task)
        .filter(
            Task.id == task_id,
            Task.user_id == current_user.id,
        )
        .first()
    )

    if not task:
        raise HTTPException(
            status_code=404,
            detail="Task not found",
        )

    db.delete(task)
    db.commit()

    return {
        "message": "Task deleted successfully",
    }


# =========================================================
# PROJECT ROUTES
# =========================================================


@router.get(
    "/projects",
    tags=["Projects"],
)
def get_projects(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """
    Return only projects belonging to the logged-in user.
    """

    return (
        db.query(Project)
        .filter(Project.user_id == current_user.id)
        .order_by(Project.id.desc())
        .all()
    )


@router.post(
    "/projects",
    tags=["Projects"],
)
def create_project(
    project_data: ProjectCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """
    Create a project for the logged-in user.
    """

    new_project = Project(
        name=project_data.name,
        description=project_data.description,
        status=project_data.status,
        deadline=project_data.deadline,
        user_id=current_user.id,
    )

    db.add(new_project)
    db.commit()
    db.refresh(new_project)

    return new_project


@router.put(
    "/projects/{project_id}",
    tags=["Projects"],
)
def update_project(
    project_id: int,
    project_data: ProjectUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """
    Update only a project belonging to the logged-in user.
    """

    project = (
        db.query(Project)
        .filter(
            Project.id == project_id,
            Project.user_id == current_user.id,
        )
        .first()
    )

    if not project:
        raise HTTPException(
            status_code=404,
            detail="Project not found",
        )

    if project_data.name is not None:
        project.name = project_data.name

    if project_data.description is not None:
        project.description = project_data.description

    if project_data.status is not None:
        project.status = project_data.status

    if project_data.deadline is not None:
        project.deadline = project_data.deadline

    db.commit()
    db.refresh(project)

    return project


@router.delete(
    "/projects/{project_id}",
    tags=["Projects"],
)
def delete_project(
    project_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """
    Delete only a project belonging to the logged-in user.
    """

    project = (
        db.query(Project)
        .filter(
            Project.id == project_id,
            Project.user_id == current_user.id,
        )
        .first()
    )

    if not project:
        raise HTTPException(
            status_code=404,
            detail="Project not found",
        )

    # -----------------------------------------------------
    # Remove project reference from user's tasks
    # -----------------------------------------------------

    user_tasks = (
        db.query(Task)
        .filter(
            Task.project_id == project.id,
            Task.user_id == current_user.id,
        )
        .all()
    )

    for task in user_tasks:
        task.project_id = None

    db.delete(project)
    db.commit()

    return {
        "message": "Project deleted successfully",
    }


# =========================================================
# DOCUMENT ROUTES
# =========================================================


@router.get(
    "/documents",
    tags=["Documents"],
)
def get_documents(
    search: str | None = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """
    Return only documents belonging to the logged-in user.
    """

    query = (
        db.query(Document)
        .filter(Document.user_id == current_user.id)
    )

    if search and search.strip():

        search_value = f"%{search.strip()}%"

        query = query.filter(
            (Document.name.ilike(search_value))
            |
            (Document.type.ilike(search_value))
            |
            (Document.description.ilike(search_value))
        )

    return (
        query
        .order_by(Document.id.desc())
        .all()
    )


# =========================================================
# UPLOAD DOCUMENT
# =========================================================


@router.post(
    "/documents",
    tags=["Documents"],
)
def upload_document(
    file: UploadFile = File(...),
    description: str = Form(""),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """
    Upload a document for the logged-in user.
    """

    if not file.filename:
        raise HTTPException(
            status_code=400,
            detail="No file selected",
        )

    original_filename = file.filename

    # -----------------------------------------------------
    # Remove directory information
    # -----------------------------------------------------

    safe_filename = Path(
        original_filename
    ).name

    if not safe_filename:
        raise HTTPException(
            status_code=400,
            detail="Invalid filename",
        )

    # -----------------------------------------------------
    # Prevent overwriting files
    #
    # We include the user ID in the filename so two users
    # can safely upload files with the same name.
    # -----------------------------------------------------

    base_name = Path(
        safe_filename
    ).stem

    extension = Path(
        safe_filename
    ).suffix

    final_filename = (
        f"user_{current_user.id}_{safe_filename}"
    )

    counter = 1

    while (
        UPLOAD_DIR / final_filename
    ).exists():

        final_filename = (
            f"user_{current_user.id}_"
            f"{base_name}_{counter}"
            f"{extension}"
        )

        counter += 1

    final_path = (
        UPLOAD_DIR / final_filename
    )

    # -----------------------------------------------------
    # Save file
    # -----------------------------------------------------

    try:

        with final_path.open("wb") as buffer:

            shutil.copyfileobj(
                file.file,
                buffer,
            )

    except Exception as error:

        print(
            "FILE SAVE ERROR:",
            error,
        )

        raise HTTPException(
            status_code=500,
            detail="Failed to save uploaded file",
        )

    # -----------------------------------------------------
    # Determine document type
    # -----------------------------------------------------

    content_type = (
        file.content_type or ""
    ).lower()

    extension_lower = extension.lower()

    if (
        content_type == "application/pdf"
        or extension_lower == ".pdf"
    ):

        document_type = "PDF"

    elif (
        "word" in content_type
        or "document" in content_type
        or extension_lower in [".doc", ".docx"]
    ):

        document_type = "Word"

    elif (
        "excel" in content_type
        or "spreadsheet" in content_type
        or extension_lower in [".xls", ".xlsx"]
    ):

        document_type = "Excel"

    elif (
        "powerpoint" in content_type
        or "presentation" in content_type
        or extension_lower in [".ppt", ".pptx"]
    ):

        document_type = "PowerPoint"

    elif (
        content_type.startswith("image/")
        or extension_lower in [
            ".jpg",
            ".jpeg",
            ".png",
            ".gif",
            ".webp",
            ".svg",
        ]
    ):

        document_type = "Image"

    elif (
        content_type.startswith("text/")
        or extension_lower in [
            ".txt",
            ".csv",
            ".md",
        ]
    ):

        document_type = "Text"

    else:

        document_type = (
            extension_lower
            .replace(".", "")
            .upper()
            or "Other"
        )

    # -----------------------------------------------------
    # Save database record
    # -----------------------------------------------------

    new_document = Document(
        name=safe_filename,
        type=document_type,
        description=description.strip(),
        file_path=str(final_path),
        created_at=datetime.utcnow(),
        user_id=current_user.id,
    )

    try:

        db.add(new_document)

        db.commit()

        db.refresh(new_document)

    except Exception as error:

        db.rollback()

        if final_path.exists():

            try:
                final_path.unlink()
            except Exception:
                pass

        print(
            "DATABASE ERROR:",
            error,
        )

        raise HTTPException(
            status_code=500,
            detail="Failed to save document information",
        )

    return new_document


# =========================================================
# GET DOCUMENT INFORMATION
# =========================================================


@router.get(
    "/documents/{document_id}",
    tags=["Documents"],
)
def get_document(
    document_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """
    Return a document only if it belongs to the logged-in user.
    """

    document = (
        db.query(Document)
        .filter(
            Document.id == document_id,
            Document.user_id == current_user.id,
        )
        .first()
    )

    if not document:
        raise HTTPException(
            status_code=404,
            detail="Document not found",
        )

    return document


# =========================================================
# OPEN DOCUMENT
# =========================================================


@router.get(
    "/documents/{document_id}/open",
    tags=["Documents"],
)
def open_document(
    document_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """
    Open a document only if it belongs to the logged-in user.
    """

    document = (
        db.query(Document)
        .filter(
            Document.id == document_id,
            Document.user_id == current_user.id,
        )
        .first()
    )

    if not document:
        raise HTTPException(
            status_code=404,
            detail="Document not found",
        )

    # -----------------------------------------------------
    # Resolve stored path
    # -----------------------------------------------------

    file_path = Path(
        document.file_path
    )

    if not file_path.is_absolute():

        file_path = (
            BASE_DIR / file_path
        )

    # -----------------------------------------------------
    # Check file
    # -----------------------------------------------------

    if not file_path.exists():

        raise HTTPException(
            status_code=404,
            detail=(
                "File does not exist on server: "
                f"{file_path}"
            ),
        )

    if not file_path.is_file():

        raise HTTPException(
            status_code=404,
            detail="Document path is not a file",
        )

    # -----------------------------------------------------
    # MIME type
    # -----------------------------------------------------

    extension = (
        file_path.suffix.lower()
    )

    mime_types = {
        ".pdf": "application/pdf",

        ".txt": "text/plain",
        ".csv": "text/csv",

        ".jpg": "image/jpeg",
        ".jpeg": "image/jpeg",
        ".png": "image/png",
        ".gif": "image/gif",
        ".webp": "image/webp",

        ".html": "text/html",
        ".htm": "text/html",

        ".json": "application/json",

        ".doc": "application/msword",

        ".docx": (
            "application/"
            "vnd.openxmlformats-officedocument."
            "wordprocessingml.document"
        ),

        ".xls": "application/vnd.ms-excel",

        ".xlsx": (
            "application/"
            "vnd.openxmlformats-officedocument."
            "spreadsheetml.sheet"
        ),

        ".ppt": "application/vnd.ms-powerpoint",

        ".pptx": (
            "application/"
            "vnd.openxmlformats-officedocument."
            "presentationml.presentation"
        ),
    }

    media_type = mime_types.get(
        extension
    )

    if not media_type:

        media_type = (
            mimetypes.guess_type(
                str(file_path)
            )[0]
            or "application/octet-stream"
        )

    # -----------------------------------------------------
    # Open inline
    # -----------------------------------------------------

    return FileResponse(
        path=str(file_path),
        media_type=media_type,
        headers={
            "Content-Disposition": (
                f'inline; filename="{document.name}"'
            )
        },
    )


# =========================================================
# DELETE DOCUMENT
# =========================================================


@router.delete(
    "/documents/{document_id}",
    tags=["Documents"],
)
def delete_document(
    document_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """
    Delete only a document belonging to the logged-in user.
    """

    document = (
        db.query(Document)
        .filter(
            Document.id == document_id,
            Document.user_id == current_user.id,
        )
        .first()
    )

    if not document:
        raise HTTPException(
            status_code=404,
            detail="Document not found",
        )

    # -----------------------------------------------------
    # Delete physical file
    # -----------------------------------------------------

    if document.file_path:

        file_path = Path(
            document.file_path
        )

        if not file_path.is_absolute():

            file_path = (
                BASE_DIR / file_path
            )

        if file_path.exists():

            try:

                file_path.unlink()

            except Exception as error:

                print(
                    "FILE DELETE ERROR:",
                    error,
                )

    # -----------------------------------------------------
    # Delete database record
    # -----------------------------------------------------

    db.delete(document)
    db.commit()

    return {
        "message": "Document deleted successfully",
    }


# =========================================================
# ANALYTICS
# =========================================================


@router.get(
    "/analytics",
    tags=["Analytics"],
)
def get_analytics(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """
    Analytics only for the logged-in user.
    """

    # =====================================================
    # TASKS
    # =====================================================

    tasks = (
        db.query(Task)
        .filter(Task.user_id == current_user.id)
        .all()
    )

    total_tasks = len(tasks)

    completed_tasks = sum(
        1
        for task in tasks
        if task.completed
    )

    pending_tasks = (
        total_tasks - completed_tasks
    )

    completion_percentage = (
        round(
            (completed_tasks / total_tasks) * 100,
            1,
        )
        if total_tasks > 0
        else 0
    )

    # =====================================================
    # TASK PRIORITIES
    # =====================================================

    priority_counts = {
        "High": 0,
        "Medium": 0,
        "Low": 0,
    }

    for task in tasks:

        priority = (
            task.priority
            or "Medium"
        )

        if priority not in priority_counts:
            priority_counts[priority] = 0

        priority_counts[priority] += 1

    # =====================================================
    # PROJECTS
    # =====================================================

    projects = (
        db.query(Project)
        .filter(Project.user_id == current_user.id)
        .all()
    )

    total_projects = len(projects)

    active_projects = sum(
        1
        for project in projects
        if (
            project.status or ""
        ).lower() == "active"
    )

    completed_projects = sum(
        1
        for project in projects
        if (
            project.status or ""
        ).lower()
        in [
            "completed",
            "complete",
        ]
    )

    # =====================================================
    # DOCUMENTS
    # =====================================================

    total_documents = (
        db.query(Document)
        .filter(
            Document.user_id == current_user.id
        )
        .count()
    )

    # =====================================================
    # TASKS BY PROJECT
    # =====================================================

    project_task_counts = []

    for project in projects:

        project_tasks = [
            task
            for task in tasks
            if task.project_id == project.id
        ]

        project_task_counts.append(
            {
                "project_id": project.id,
                "project_name": project.name,
                "total_tasks": len(
                    project_tasks
                ),
                "completed_tasks": sum(
                    1
                    for task in project_tasks
                    if task.completed
                ),
                "pending_tasks": sum(
                    1
                    for task in project_tasks
                    if not task.completed
                ),
            }
        )

    # =====================================================
    # RECENT TASKS
    # =====================================================

    recent_tasks = sorted(
        tasks,
        key=lambda task: task.id,
        reverse=True,
    )[:5]

    recent_tasks_data = []

    for task in recent_tasks:

        project_name = None

        if task.project_id is not None:

            project = (
                db.query(Project)
                .filter(
                    Project.id == task.project_id,
                    Project.user_id == current_user.id,
                )
                .first()
            )

            if project:
                project_name = project.name

        recent_tasks_data.append(
            {
                "id": task.id,
                "title": task.title,
                "due_date": task.due_date,
                "priority": task.priority,
                "completed": task.completed,
                "project_name": project_name,
            }
        )

    # =====================================================
    # RESPONSE
    # =====================================================

    return {
        "tasks": {
            "total": total_tasks,
            "completed": completed_tasks,
            "pending": pending_tasks,
            "completion_percentage": completion_percentage,
            "priority_counts": priority_counts,
        },

        "projects": {
            "total": total_projects,
            "active": active_projects,
            "completed": completed_projects,
            "task_counts": project_task_counts,
        },

        "documents": {
            "total": total_documents,
        },

        "recent_tasks": recent_tasks_data,
    }