from uuid import UUID

from fastapi import Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.security import AuthenticatedUser, get_current_user
from app.db.session import get_session
from app.models.wedding import Wedding, WeddingMember


def get_accessible_wedding(
    wedding_id: UUID,
    session: Session = Depends(get_session),
    current_user: AuthenticatedUser = Depends(get_current_user),
) -> Wedding:
    statement = (
        select(Wedding)
        .join(WeddingMember, WeddingMember.wedding_id == Wedding.id)
        .where(
            Wedding.id == wedding_id,
            WeddingMember.user_id == current_user.id,
            WeddingMember.is_active.is_(True),
        )
    )
    wedding = session.scalar(statement)
    if wedding is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Wedding not found.",
        )
    return wedding


def require_wedding_owner(
    wedding_id: UUID,
    session: Session = Depends(get_session),
    current_user: AuthenticatedUser = Depends(get_current_user),
) -> Wedding:
    statement = (
        select(Wedding)
        .join(WeddingMember, WeddingMember.wedding_id == Wedding.id)
        .where(
            Wedding.id == wedding_id,
            WeddingMember.user_id == current_user.id,
            WeddingMember.is_active.is_(True),
            WeddingMember.role == "owner",
        )
    )
    wedding = session.scalar(statement)
    if wedding is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Wedding not found.",
        )
    return wedding
