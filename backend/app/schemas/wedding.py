from datetime import date

from pydantic import Field, model_validator

from app.schemas.common import ORMModel, TimestampedResource


class WeddingCreate(ORMModel):
    name: str = Field(min_length=1, max_length=120)
    wedding_date: date | None = None
    location: str | None = Field(default=None, max_length=200)


class WeddingUpdate(ORMModel):
    name: str | None = Field(default=None, min_length=1, max_length=120)
    wedding_date: date | None = None
    location: str | None = Field(default=None, max_length=200)

    @model_validator(mode="after")
    def name_must_not_be_null(self) -> "WeddingUpdate":
        if "name" in self.model_fields_set and self.name is None:
            raise ValueError("name cannot be null")
        return self


class WeddingRead(TimestampedResource):
    name: str
    wedding_date: date | None
    location: str | None
