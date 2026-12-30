from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, Query, Response, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.api.deps import get_accessible_wedding, require_wedding_owner
from app.core.security import AuthenticatedUser, get_current_user
from app.db.session import get_session
from app.models.wedding import Wedding, WeddingMember
from app.schemas.wedding import WeddingCreate, WeddingRead, WeddingUpdate

router = APIRouter()


@router.get("", response_model=list[WeddingRead], summary="List your wedding workspaces")
def list_weddings(
    limit: int = Query(default=50, ge=1, le=100),
    offset: int = Query(default=0, ge=0),
    session: Session = Depends(get_session),
    current_user: AuthenticatedUser = Depends(get_current_user),
) -> list[Wedding]:
    statement = (
        select(Wedding)
        .join(WeddingMember, WeddingMember.wedding_id == Wedding.id)
        .where(
            WeddingMember.user_id == current_user.id,
            WeddingMember.is_active.is_(True),
        )
        .order_by(Wedding.created_at.desc(), Wedding.id)
        .offset(offset)
        .limit(limit)
    )
    return list(session.scalars(statement).all())


@router.post(
    "",
    response_model=WeddingRead,
    status_code=status.HTTP_201_CREATED,
    summary="Create a wedding workspace",
)
def create_wedding(
    payload: WeddingCreate,
    session: Session = Depends(get_session),
    current_user: AuthenticatedUser = Depends(get_current_user),
) -> Wedding:
    wedding = Wedding(**payload.model_dump())
    session.add(wedding)
    session.flush()
    session.add(
        WeddingMember(
            wedding_id=wedding.id,
            user_id=current_user.id,
            role="owner",
        )
    )
    session.commit()
    session.refresh(wedding)
    return wedding


@router.get("/{wedding_id}", response_model=WeddingRead, summary="Get a wedding workspace")
def get_wedding(
    wedding: Wedding = Depends(get_accessible_wedding),
) -> Wedding:
    return wedding


@router.patch(
    "/{wedding_id}",
    response_model=WeddingRead,
    summary="Update a wedding workspace",
)
def update_wedding(
    payload: WeddingUpdate,
    wedding: Wedding = Depends(require_wedding_owner),
    session: Session = Depends(get_session),
) -> Wedding:
    changes = payload.model_dump(exclude_unset=True)
    for field, value in changes.items():
        setattr(wedding, field, value)
    session.commit()
    session.refresh(wedding)
    return wedding


@router.delete(
    "/{wedding_id}",
    status_code=status.HTTP_204_NO_CONTENT,
    summary="Delete a wedding workspace",
)
def delete_wedding(
    wedding: Wedding = Depends(require_wedding_owner),
    session: Session = Depends(get_session),
) -> Response:
    session.delete(wedding)
    session.commit()
    return Response(status_code=status.HTTP_204_NO_CONTENT)


@router.get("/{wedding_id}/membership", summary="Check your workspace membership")
def get_membership(
    wedding_id: UUID,
    session: Session = Depends(get_session),
    current_user: AuthenticatedUser = Depends(get_current_user),
    wedding: Wedding = Depends(get_accessible_wedding),
) -> dict[str, str]:
    member = session.scalar(
        select(WeddingMember).where(
            WeddingMember.wedding_id == wedding.id,
            WeddingMember.user_id == current_user.id,
            WeddingMember.is_active.is_(True),
        )
    )
    if member is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Wedding not found.")
    return {"wedding_id": str(wedding_id), "role": member.role}
