from datetime import date
from typing import Literal

from pydantic import Field, model_validator

from app.schemas.common import ORMModel, TimestampedResource


class TaskCreate(ORMModel):
    title: str = Field(min_length=1, max_length=200)
    category: str | None = Field(default=None, max_length=80)
    due_date: date | None = None
    is_completed: bool = False


class TaskUpdate(ORMModel):
    title: str | None = Field(default=None, min_length=1, max_length=200)
    category: str | None = Field(default=None, max_length=80)
    due_date: date | None = None
    is_completed: bool | None = None

    @model_validator(mode="after")
    def title_must_not_be_null(self) -> "TaskUpdate":
        if "title" in self.model_fields_set and self.title is None:
            raise ValueError("title cannot be null")
        return self


class TaskRead(TimestampedResource):
    title: str
    category: str | None
    due_date: date | None
    is_completed: bool


TaskStatus = Literal["all", "open", "completed"]
