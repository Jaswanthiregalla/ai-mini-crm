from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session

from app import models, schemas
from app.database import get_db

router = APIRouter(
    prefix="/customers",
    tags=["Customers"],
)


@router.post(
    "",
    response_model=schemas.CustomerResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_customer(
    customer_data: schemas.CustomerCreate,
    db: Session = Depends(get_db),
):
    existing_customer = (
        db.query(models.Customer)
        .filter(models.Customer.email == customer_data.email)
        .first()
    )

    if existing_customer:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Customer with this email already exists",
        )

    new_customer = models.Customer(
        name=customer_data.name,
        email=customer_data.email,
        phone=customer_data.phone,
        company=customer_data.company,
        status=customer_data.status,
    )

    db.add(new_customer)
    db.commit()
    db.refresh(new_customer)

    

    return new_customer

@router.get(
    "",
    response_model=list[schemas.CustomerResponse],
)
def get_customers(
    skip: int = Query(default=0, ge=0),
    limit: int = Query(default=20, ge=1, le=100),
    db: Session = Depends(get_db),
):
    customers = (
        db.query(models.Customer)
        .offset(skip)
        .limit(limit)
        .all()
    )

    return customers

@router.get(
    "/{customer_id}",
    response_model=schemas.CustomerResponse,
)
def get_customer(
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

    return customer

@router.put(
    "/{customer_id}",
    response_model=schemas.CustomerResponse,
)
def update_customer(
    customer_id: int,
    customer_data: schemas.CustomerUpdate,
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

    if customer_data.email is not None:
        customer_with_same_email = (
            db.query(models.Customer)
            .filter(
                models.Customer.email == customer_data.email,
                models.Customer.id != customer_id,
            )
            .first()
        )

        if customer_with_same_email:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="Another customer already uses this email",
            )

    update_data = customer_data.model_dump(
        exclude_unset=True
    )

    for field, value in update_data.items():
        setattr(customer, field, value)

    db.commit()
    db.refresh(customer)

    return customer


@router.delete(
    "/{customer_id}",
    status_code=status.HTTP_204_NO_CONTENT,
)
def delete_customer(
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

    db.delete(customer)
    db.commit()

    return None