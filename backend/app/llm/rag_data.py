from sqlalchemy.orm import Session
from langchain_core.documents import Document
from app.models.user import User
from app.models.task_db import Task
from app.models.comment_model import Comment
from app.models.activity_model import ActivityLog
from app.models.role_db import Role


def get_all_documents(db: Session):
    docs = []

    # ---------- TASKS ----------
    tasks = db.query(Task).all()
    content = f"There are total {len(tasks)} tasks in the system:\n"
    docs.append(Document(page_content=content, metadata={"table": "tasks", "total_tasks": len(tasks)}))
    for t in tasks:
        content = (
            f"Task #{t.id}: Title={t.title}, Description={t.description},Due_date={t.due_date} "
            f"Status={t.status}, Priority={t.priority}, "
            f"Assigned to={t.assigned_to.name if t.assigned_to else 'Unknown'}, Created by={t.created_by.name if t.created_by else 'Unknown'}"
        )
        docs.append(Document(page_content=content, metadata={"table": "tasks", "task_id": t.id}))

    # ---------- USERS ----------
    users = db.query(User).all()
    content = f"There are total {len(users)} users in the system:\n"
    docs.append(Document(page_content=content, metadata={"table": "users", "total_users": len(users)}))
    for u in users:
        # print(u.role)
        content = (
            f"User #{u.id}: Name={u.name}, Email={u.email},is_verified={u.is_verified} "
            f"Role={u.role}"
        )
        docs.append(Document(page_content=content, metadata={"table": "users", "user_id": u.id}))

    # ---------- COMMENTS ----------
    comments = db.query(Comment).all()
    content = f"There are total {len(comments)} comments in the system:\n"
    docs.append(Document(page_content=content, metadata={"table": "comments", "total_comments": len(comments)}))
    for c in comments:
        content = (
            f"Comment #{c.id} on Task #{c.task_id} by User {c.user_id}: {c.content}"
        )
        docs.append(Document(page_content=content, metadata={"table": "comments", "comment_id": c.id}))

    # ---------- ACTIVITY LOGS ----------
    logs = db.query(ActivityLog).all()
    content = f"There are total {len(logs)} activity logs in the system:\n"
    docs.append(Document(page_content=content, metadata={"table": "activity_logs", "total_logs": len(logs)}))
    for l in logs:
        content = (
            f"ActivityLog #{l.id}: Actor={l.actor_id}, Action={l.action}, "
            f"Entity={l.entity_type}#{l.entity_id}, Description={l.description}, "
            f"Timestamp={l.created_at}"
        )
        docs.append(Document(page_content=content, metadata={"table": "activity_logs", "log_id": l.id}))

    # ---------- ROLES ----------
    roles = db.query(Role).all()
    content = f"There are total {len(roles)} roles in the system:\n"
    docs.append(Document(page_content=content, metadata={"table": "roles", "total_roles": len(roles)}))
    for r in roles:
        content = f"Role #{r.id}, Name={r.name}, Description={r.description if r.description else 'None'}"
        docs.append(Document(page_content=content, metadata={"table": "roles", "role_id": r.id}))

    return docs
