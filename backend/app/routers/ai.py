from fastapi import APIRouter, Depends, HTTPException, status
from openai import APIConnectionError, APIError, AuthenticationError, RateLimitError
from sqlalchemy.orm import Session

from app import models, schemas
from app.database import get_db
from app.services.ai_service import summarize_customer_notes

router = APIRouter(
    prefix="/ai",
    tags=["AI"],
)


@router.post(
    "/summarize-notes",
    response_model=schemas.CustomerNotesSummaryResponse,
)
def summarize_notes(
    request_data: schemas.CustomerNotesSummaryRequest,
    db: Session = Depends(get_db),
):
    customer = (
        db.query(models.Customer)
        .filter(models.Customer.id == request_data.customer_id)
        .first()
    )

    if not customer:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Customer not found",
        )

    notes = (
        db.query(models.Note)
        .filter(models.Note.customer_id == request_data.customer_id)
        .order_by(models.Note.created_at.asc())
        .all()
    )

    if not notes:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Add at least one customer note before generating a summary",
        )

    note_contents = [note.content for note in notes]

    try:
        summary = summarize_customer_notes(
            customer_name=customer.name,
            company=customer.company,
            notes=note_contents,
        )

        return {
            "customer_id": customer.id,
            "summary": summary,
        }

    except AuthenticationError:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="The AI API key is invalid or unavailable",
        )

    except RateLimitError:
        raise HTTPException(
            status_code=status.HTTP_429_TOO_MANY_REQUESTS,
            detail="AI request limit reached. Please try again shortly",
        )

    except APIConnectionError:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Unable to connect to the AI service",
        )

    except APIError:
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail="The AI service could not process the request",
        )

    except ValueError as error:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(error),
        )