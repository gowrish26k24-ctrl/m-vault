from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, Query, Response, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.api.deps import get_accessible_wedding
from app.db.session import get_session
from app.models.guest import Guest
from app.models.wedding import Wedding
from app.schemas.guest import GuestCreate, GuestRead, GuestUpdate

router = APIRouter()


def _get_guest(session: Session, wedding_id: UUID, guest_id: UUID) -> Guest:
    guest = session.scalar(
        select(Guest).where(Guest.id == guest_id, Guest.wedding_id == wedding_id)
    )
    if guest is None:
        raise HTTPException(status_code=404, detail="Guest not found.")
    return guest


@router.get("", response_model=list[GuestRead], summary="List wedding guests")
def list_guests(
    rsvp_status: str | None = Query(default=None, pattern=r"^(pending|accepted|declined)$"),
    limit: int = Query(default=100, ge=1, le=100),
    offset: int = Query(default=0, ge=0),
    wedding: Wedding = Depends(get_accessible_wedding),
    session: Session = Depends(get_session),
) -> list[Guest]:
    statement = select(Guest).where(Guest.wedding_id == wedding.id)
    if rsvp_status:
        statement = statement.where(Guest.rsvp_status == rsvp_status)
    statement = statement.order_by(Guest.full_name, Guest.id)
    return list(session.scalars(statement.offset(offset).limit(limit)).all())


@router.post(
    "",
    response_model=GuestRead,
    status_code=status.HTTP_201_CREATED,
    summary="Add a wedding guest",
)
def create_guest(
    payload: GuestCreate,
    wedding: Wedding = Depends(get_accessible_wedding),
    session: Session = Depends(get_session),
) -> Guest:
    guest = Guest(wedding_id=wedding.id, **payload.model_dump())
    session.add(guest)
    session.commit()
    session.refresh(guest)
    return guest


@router.get("/{guest_id}", response_model=GuestRead, summary="Get a wedding guest")
def get_guest(
    guest_id: UUID,
    wedding: Wedding = Depends(get_accessible_wedding),
    session: Session = Depends(get_session),
) -> Guest:
    return _get_guest(session, wedding.id, guest_id)


@router.patch("/{guest_id}", response_model=GuestRead, summary="Update a wedding guest")
def update_guest(
    guest_id: UUID,
    payload: GuestUpdate,
    wedding: Wedding = Depends(get_accessible_wedding),
    session: Session = Depends(get_session),
) -> Guest:
    guest = _get_guest(session, wedding.id, guest_id)
    for field, value in payload.model_dump(exclude_unset=True).items():
        setattr(guest, field, value)
    session.commit()
    session.refresh(guest)
    return guest


@router.delete("/{guest_id}", status_code=status.HTTP_204_NO_CONTENT, summary="Delete a guest")
def delete_guest(
    guest_id: UUID,
    wedding: Wedding = Depends(get_accessible_wedding),
    session: Session = Depends(get_session),
) -> Response:
    session.delete(_get_guest(session, wedding.id, guest_id))
    session.commit()
    return Response(status_code=status.HTTP_204_NO_CONTENT)
