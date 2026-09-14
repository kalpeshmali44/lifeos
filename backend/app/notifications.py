from datetime import datetime, date, timedelta

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from .database import get_db
from .models import Task, User
from .auth import get_current_user


router = APIRouter(
    prefix="/notifications",
    tags=["Notifications"],
)


# =========================================================
# DATE PARSER
# =========================================================

def parse_due_date(value):
    """
    Try to convert the existing Task.due_date string
    into a Python date.
    """

    if not value:
        return None

    value = str(value).strip()

    formats = [
        "%Y-%m-%d",
        "%Y/%m/%d",
        "%d-%m-%Y",
        "%d/%m/%Y",
        "%m-%d-%Y",
        "%m/%d/%Y",
    ]

    for fmt in formats:
        try:
            return datetime.strptime(
                value,
                fmt,
            ).date()
        except ValueError:
            continue

    return None


# =========================================================
# GET NOTIFICATIONS
# =========================================================

@router.get("")
def get_notifications(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """
    Generate notifications from the current user's
    LifeOS tasks only.
    """

    # -----------------------------------------------------
    # GET ONLY CURRENT USER'S TASKS
    # -----------------------------------------------------

    tasks = (
        db.query(Task)
        .filter(
            Task.user_id == current_user.id
        )
        .order_by(Task.id.desc())
        .all()
    )

    today = date.today()
    tomorrow = today + timedelta(days=1)

    notifications = []

    # =====================================================
    # PROCESS TASKS
    # =====================================================

    for task in tasks:

        # -------------------------------------------------
        # Ignore completed tasks
        # -------------------------------------------------

        if task.completed:
            continue

        due = parse_due_date(
            task.due_date
        )

        # =================================================
        # OVERDUE
        # =================================================

        if due and due < today:

            days_overdue = (
                today - due
            ).days

            notifications.append(
                {
                    "id": f"overdue-{task.id}",
                    "type": "overdue",
                    "title": "Overdue task",
                    "message": (
                        f'"{task.title}" is '
                        f"{days_overdue} "
                        f'{"day" if days_overdue == 1 else "days"} '
                        "overdue."
                    ),
                    "task_id": task.id,
                    "priority": task.priority,
                    "due_date": task.due_date,
                    "read": False,
                }
            )

        # =================================================
        # DUE TODAY
        # =================================================

        elif due == today:

            notifications.append(
                {
                    "id": f"today-{task.id}",
                    "type": "today",
                    "title": "Task due today",
                    "message": (
                        f'"{task.title}" is due today.'
                    ),
                    "task_id": task.id,
                    "priority": task.priority,
                    "due_date": task.due_date,
                    "read": False,
                }
            )

        # =================================================
        # DUE TOMORROW
        # =================================================

        elif due == tomorrow:

            notifications.append(
                {
                    "id": f"tomorrow-{task.id}",
                    "type": "tomorrow",
                    "title": "Task due tomorrow",
                    "message": (
                        f'"{task.title}" is due tomorrow.'
                    ),
                    "task_id": task.id,
                    "priority": task.priority,
                    "due_date": task.due_date,
                    "read": False,
                }
            )

        # =================================================
        # HIGH PRIORITY
        # =================================================

        if task.priority == "High":

            notifications.append(
                {
                    "id": f"priority-{task.id}",
                    "type": "priority",
                    "title": "High priority task",
                    "message": (
                        f'"{task.title}" needs your attention.'
                    ),
                    "task_id": task.id,
                    "priority": task.priority,
                    "due_date": task.due_date,
                    "read": False,
                }
            )

    # =====================================================
    # SORT NOTIFICATIONS
    # =====================================================

    priority_order = {
        "overdue": 0,
        "today": 1,
        "priority": 2,
        "tomorrow": 3,
    }

    notifications.sort(
        key=lambda item: priority_order.get(
            item["type"],
            99,
        )
    )

    # =====================================================
    # RESPONSE
    # =====================================================

    return {
        "count": len(notifications),
        "notifications": notifications,
    }