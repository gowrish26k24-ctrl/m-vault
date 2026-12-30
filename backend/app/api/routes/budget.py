from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, Query, Response, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.api.deps import get_accessible_wedding
from app.db.session import get_session
from app.models.budget import BudgetItem
from app.models.wedding import Wedding
from app.schemas.budget import BudgetItemCreate, BudgetItemRead, BudgetItemUpdate

router = APIRouter()


def _get_budget_item(session: Session, wedding_id: UUID, item_id: UUID) -> BudgetItem:
    item = session.scalar(
        select(BudgetItem).where(
            BudgetItem.id == item_id,
            BudgetItem.wedding_id == wedding_id,
        )
    )
    if item is None:
        raise HTTPException(status_code=404, detail="Budget item not found.")
    return item


@router.get("", response_model=list[BudgetItemRead], summary="List budget items")
def list_budget_items(
    limit: int = Query(default=100, ge=1, le=100),
    offset: int = Query(default=0, ge=0),
    wedding: Wedding = Depends(get_accessible_wedding),
    session: Session = Depends(get_session),
) -> list[BudgetItem]:
    statement = (
        select(BudgetItem)
        .where(BudgetItem.wedding_id == wedding.id)
        .order_by(BudgetItem.category, BudgetItem.id)
        .offset(offset)
        .limit(limit)
    )
    return list(session.scalars(statement).all())


@router.post(
    "",
    response_model=BudgetItemRead,
    status_code=status.HTTP_201_CREATED,
    summary="Create a budget item",
)
def create_budget_item(
    payload: BudgetItemCreate,
    wedding: Wedding = Depends(get_accessible_wedding),
    session: Session = Depends(get_session),
) -> BudgetItem:
    item = BudgetItem(wedding_id=wedding.id, **payload.model_dump())
    session.add(item)
    session.commit()
    session.refresh(item)
    return item


@router.get("/{item_id}", response_model=BudgetItemRead, summary="Get a budget item")
def get_budget_item(
    item_id: UUID,
    wedding: Wedding = Depends(get_accessible_wedding),
    session: Session = Depends(get_session),
) -> BudgetItem:
    return _get_budget_item(session, wedding.id, item_id)


@router.patch("/{item_id}", response_model=BudgetItemRead, summary="Update a budget item")
def update_budget_item(
    item_id: UUID,
    payload: BudgetItemUpdate,
    wedding: Wedding = Depends(get_accessible_wedding),
    session: Session = Depends(get_session),
) -> BudgetItem:
    item = _get_budget_item(session, wedding.id, item_id)
    for field, value in payload.model_dump(exclude_unset=True).items():
        setattr(item, field, value)
    session.commit()
    session.refresh(item)
    return item


@router.delete("/{item_id}", status_code=status.HTTP_204_NO_CONTENT, summary="Delete a budget item")
def delete_budget_item(
    item_id: UUID,
    wedding: Wedding = Depends(get_accessible_wedding),
    session: Session = Depends(get_session),
) -> Response:
    session.delete(_get_budget_item(session, wedding.id, item_id))
    session.commit()
    return Response(status_code=status.HTTP_204_NO_CONTENT)
