"""Create wedding workspace and planning tables.

Revision ID: 0001_initial
Revises:
"""

from typing import Sequence

from alembic import op
import sqlalchemy as sa

revision: str = "0001_initial"
down_revision: str | None = None
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None


def upgrade() -> None:
    op.create_table(
        "weddings",
        sa.Column("id", sa.Uuid(as_uuid=True), nullable=False),
        sa.Column("name", sa.String(length=120), nullable=False),
        sa.Column("wedding_date", sa.Date(), nullable=True),
        sa.Column("location", sa.String(length=200), nullable=True),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=False),
        sa.PrimaryKeyConstraint("id"),
    )
    op.create_table(
        "wedding_members",
        sa.Column("id", sa.Uuid(as_uuid=True), nullable=False),
        sa.Column("wedding_id", sa.Uuid(as_uuid=True), nullable=False),
        sa.Column("user_id", sa.String(length=128), nullable=False),
        sa.Column("role", sa.String(length=20), nullable=False),
        sa.Column("is_active", sa.Boolean(), nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
        sa.ForeignKeyConstraint(["wedding_id"], ["weddings.id"], ondelete="CASCADE"),
        sa.PrimaryKeyConstraint("id"),
        sa.UniqueConstraint("wedding_id", "user_id", name="uq_wedding_member_user"),
    )
    op.create_index("ix_wedding_members_user_id", "wedding_members", ["user_id"])
    op.create_index("ix_wedding_members_wedding_id", "wedding_members", ["wedding_id"])

    op.create_table(
        "planning_tasks",
        sa.Column("id", sa.Uuid(as_uuid=True), nullable=False),
        sa.Column("wedding_id", sa.Uuid(as_uuid=True), nullable=False),
        sa.Column("title", sa.String(length=200), nullable=False),
        sa.Column("category", sa.String(length=80), nullable=True),
        sa.Column("due_date", sa.Date(), nullable=True),
        sa.Column("is_completed", sa.Boolean(), nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=False),
        sa.CheckConstraint("length(title) > 0", name="ck_planning_tasks_title_nonempty"),
        sa.ForeignKeyConstraint(["wedding_id"], ["weddings.id"], ondelete="CASCADE"),
        sa.PrimaryKeyConstraint("id"),
    )
    op.create_index("ix_planning_tasks_wedding_id", "planning_tasks", ["wedding_id"])

    op.create_table(
        "guests",
        sa.Column("id", sa.Uuid(as_uuid=True), nullable=False),
        sa.Column("wedding_id", sa.Uuid(as_uuid=True), nullable=False),
        sa.Column("full_name", sa.String(length=160), nullable=False),
        sa.Column("email", sa.String(length=320), nullable=True),
        sa.Column("group_name", sa.String(length=100), nullable=True),
        sa.Column("rsvp_status", sa.String(length=20), nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=False),
        sa.ForeignKeyConstraint(["wedding_id"], ["weddings.id"], ondelete="CASCADE"),
        sa.PrimaryKeyConstraint("id"),
    )
    op.create_index("ix_guests_wedding_id", "guests", ["wedding_id"])

    op.create_table(
        "budget_items",
        sa.Column("id", sa.Uuid(as_uuid=True), nullable=False),
        sa.Column("wedding_id", sa.Uuid(as_uuid=True), nullable=False),
        sa.Column("category", sa.String(length=100), nullable=False),
        sa.Column("description", sa.String(length=240), nullable=True),
        sa.Column("planned_amount", sa.Integer(), nullable=False),
        sa.Column("spent_amount", sa.Integer(), nullable=False),
        sa.Column("currency", sa.String(length=3), nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=False),
        sa.CheckConstraint(
            "planned_amount >= 0",
            name="ck_budget_items_planned_nonnegative",
        ),
        sa.CheckConstraint("spent_amount >= 0", name="ck_budget_items_spent_nonnegative"),
        sa.CheckConstraint("length(currency) = 3", name="ck_budget_items_currency_length"),
        sa.ForeignKeyConstraint(["wedding_id"], ["weddings.id"], ondelete="CASCADE"),
        sa.PrimaryKeyConstraint("id"),
    )
    op.create_index("ix_budget_items_wedding_id", "budget_items", ["wedding_id"])


def downgrade() -> None:
    op.drop_index("ix_budget_items_wedding_id", table_name="budget_items")
    op.drop_table("budget_items")
    op.drop_index("ix_guests_wedding_id", table_name="guests")
    op.drop_table("guests")
    op.drop_index("ix_planning_tasks_wedding_id", table_name="planning_tasks")
    op.drop_table("planning_tasks")
    op.drop_index("ix_wedding_members_wedding_id", table_name="wedding_members")
    op.drop_index("ix_wedding_members_user_id", table_name="wedding_members")
    op.drop_table("wedding_members")
    op.drop_table("weddings")
