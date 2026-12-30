from typing import Literal

from pydantic import EmailStr, Field, model_validator

from app.schemas.common import ORMModel, TimestampedResource


class GuestCreate(ORMModel):
    full_name: str = Field(min_length=1, max_length=160)
    email: EmailStr | None = None
    group_name: str | None = Field(default=None, max_length=100)
    rsvp_status: Literal["pending", "accepted", "declined"] = "pending"


class GuestUpdate(ORMModel):
    full_name: str | None = Field(default=None, min_length=1, max_length=160)
    email: EmailStr | None = None
    group_name: str | None = Field(default=None, max_length=100)
    rsvp_status: Literal["pending", "accepted", "declined"] | None = None

    @model_validator(mode="after")
    def full_name_must_not_be_null(self) -> "GuestUpdate":
        if "full_name" in self.model_fields_set and self.full_name is None:
            raise ValueError("full_name cannot be null")
        return self


class GuestRead(TimestampedResource):
    full_name: str
    email: str | None
    group_name: str | None
    rsvp_status: str
