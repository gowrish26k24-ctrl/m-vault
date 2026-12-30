from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, Query, Response, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.api.deps import get_accessible_wedding
from app.db.session import get_session
from app.models.task import PlanningTask
from app.models.wedding import Wedding
from app.schemas.task import TaskCreate, TaskRead, TaskStatus, TaskUpdate

router = APIRouter()


def _get_task(session: Session, wedding_id: UUID, task_id: UUID) -> PlanningTask:
    task = session.scalar(
        select(PlanningTask).where(
            PlanningTask.id == task_id,
            PlanningTask.wedding_id == wedding_id,
        )
    )
    if task is None:
        raise HTTPException(status_code=404, detail="Task not found.")
    return task


@router.get("", response_model=list[TaskRead], summary="List planning tasks")
def list_tasks(
    status_filter: TaskStatus = Query(default="all", alias="status"),
    limit: int = Query(default=100, ge=1, le=100),
    offset: int = Query(default=0, ge=0),
    wedding: Wedding = Depends(get_accessible_wedding),
    session: Session = Depends(get_session),
) -> list[PlanningTask]:
    statement = select(PlanningTask).where(PlanningTask.wedding_id == wedding.id)
    if status_filter == "open":
        statement = statement.where(PlanningTask.is_completed.is_(False))
    elif status_filter == "completed":
        statement = statement.where(PlanningTask.is_completed.is_(True))
    statement = statement.order_by(PlanningTask.created_at.desc(), PlanningTask.id)
    return list(session.scalars(statement.offset(offset).limit(limit)).all())


@router.post(
    "",
    response_model=TaskRead,
    status_code=status.HTTP_201_CREATED,
    summary="Create a planning task",
)
def create_task(
    payload: TaskCreate,
    wedding: Wedding = Depends(get_accessible_wedding),
    session: Session = Depends(get_session),
) -> PlanningTask:
    task = PlanningTask(wedding_id=wedding.id, **payload.model_dump())
    session.add(task)
    session.commit()
    session.refresh(task)
    return task


@router.get("/{task_id}", response_model=TaskRead, summary="Get a planning task")
def get_task(
    task_id: UUID,
    wedding: Wedding = Depends(get_accessible_wedding),
    session: Session = Depends(get_session),
) -> PlanningTask:
    return _get_task(session, wedding.id, task_id)


@router.patch("/{task_id}", response_model=TaskRead, summary="Update a planning task")
def update_task(
    task_id: UUID,
    payload: TaskUpdate,
    wedding: Wedding = Depends(get_accessible_wedding),
    session: Session = Depends(get_session),
) -> PlanningTask:
    task = _get_task(session, wedding.id, task_id)
    for field, value in payload.model_dump(exclude_unset=True).items():
        setattr(task, field, value)
    session.commit()
    session.refresh(task)
    return task


@router.delete("/{task_id}", status_code=status.HTTP_204_NO_CONTENT, summary="Delete a task")
def delete_task(
    task_id: UUID,
    wedding: Wedding = Depends(get_accessible_wedding),
    session: Session = Depends(get_session),
) -> Response:
    session.delete(_get_task(session, wedding.id, task_id))
    session.commit()
    return Response(status_code=status.HTTP_204_NO_CONTENT)
