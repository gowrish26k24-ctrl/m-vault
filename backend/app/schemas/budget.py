from typing import Annotated

from pydantic import Field, model_validator

from app.schemas.common import ORMModel, TimestampedResource

CurrencyCode = Annotated[str, Field(min_length=3, max_length=3, pattern=r"^[A-Z]{3}$")]
MAX_AMOUNT = 9_223_372_036_854_775_807


class BudgetItemCreate(ORMModel):
    category: str = Field(min_length=1, max_length=100)
    description: str | None = Field(default=None, max_length=240)
    planned_amount: int = Field(default=0, ge=0, le=MAX_AMOUNT)
    spent_amount: int = Field(default=0, ge=0, le=MAX_AMOUNT)
    currency: CurrencyCode = "USD"


class BudgetItemUpdate(ORMModel):
    category: str | None = Field(default=None, min_length=1, max_length=100)
    description: str | None = Field(default=None, max_length=240)
    planned_amount: int | None = Field(default=None, ge=0, le=MAX_AMOUNT)
    spent_amount: int | None = Field(default=None, ge=0, le=MAX_AMOUNT)
    currency: CurrencyCode | None = None

    @model_validator(mode="after")
    def required_fields_must_not_be_null(self) -> "BudgetItemUpdate":
        required_fields = {"category", "planned_amount", "spent_amount", "currency"}
        null_fields = sorted(
            field
            for field in required_fields.intersection(self.model_fields_set)
            if getattr(self, field) is None
        )
        if null_fields:
            raise ValueError(f"Fields cannot be null: {', '.join(null_fields)}")
        return self


class BudgetItemRead(TimestampedResource):
    category: str
    description: str | None
    planned_amount: int
    spent_amount: int
    currency: str
