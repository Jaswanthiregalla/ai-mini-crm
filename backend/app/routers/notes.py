from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app import models, schemas
from app.database import get_db

router = APIRouter(
    prefix="/notes",
    tags=["Notes"],
)


@router.post(
    "",
    response_model=schemas.NoteResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_note(
    note_data: schemas.NoteCreate,
    db: Session = Depends(get_db),
):
    customer = (
        db.query(models.Customer)
        .filter(models.Customer.id == note_data.customer_id)
        .first()
    )

    if customer is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Customer not found",
        )

    new_note = models.Note(
        customer_id=note_data.customer_id,
        content=note_data.content,
    )

    db.add(new_note)
    db.commit()
    db.refresh(new_note)

    return new_note

@router.get(
    "/{customer_id}",
    response_model=list[schemas.NoteResponse],
)
def get_customer_notes(
    customer_id: int,
    db: Session = Depends(get_db),
):
    customer = (
        db.query(models.Customer)
        .filter(models.Customer.id == customer_id)
        .first()
    )

    if customer is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Customer not found",
        )

    notes = (
        db.query(models.Note)
        .filter(models.Note.customer_id == customer_id)
        .order_by(models.Note.created_at.desc())
        .all()
    )

    return notes