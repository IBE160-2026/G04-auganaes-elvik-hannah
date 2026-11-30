"""The numbers on a Home's home screen (Story 7.2, FR-27, AD-1, AD-16).

Counts are over active Tasks and current Members, with `today` the UTC date. «Done last 7 days»
counts completions, not distinct Tasks: those dated today or one of the six days before, whoever
made them, also a former Member. The status is the Portfolio's rule (domain/portfolio).
"""

import uuid
from datetime import UTC, date, datetime, time, timedelta
from typing import NamedTuple

from sqlmodel import Session, col, func, select

from app.domain import homes, portfolio, tasks
from app.models.task import Task, TaskInstance

DONE_WINDOW_DAYS = 7


class HomeSummary(NamedTuple):
    overdue_count: int
    due_soon_count: int
    done_last_7_days: int
    task_count: int
    member_count: int
    tenant_count: int
    status: portfolio.PortfolioStatus


def summary_of(session: Session, home_id: uuid.UUID, today: date) -> HomeSummary:
    """The counts for one Home. The caller has already been checked against it."""
    # One open instance per active Task, so these rows are also the Home's Tasks.
    open_rows = session.exec(
        select(Task.classification, TaskInstance.due_on)
        .join(TaskInstance, col(TaskInstance.task_id) == col(Task.id))
        .where(Task.home_id == home_id, tasks.is_active(), tasks.is_open())
    ).all()
    states = [
        (classification, tasks.due_status(due_on, today)) for classification, due_on in open_rows
    ]

    first = datetime.combine(today - timedelta(days=DONE_WINDOW_DAYS - 1), time.min, UTC)
    after = datetime.combine(today + timedelta(days=1), time.min, UTC)
    done = session.exec(
        select(func.count())
        .select_from(TaskInstance)
        .join(Task, col(TaskInstance.task_id) == col(Task.id))
        .where(
            Task.home_id == home_id,
            tasks.is_active(),
            col(TaskInstance.completed_at) >= first,
            col(TaskInstance.completed_at) < after,
        )
    ).one()

    members = homes.members_of(session, home_id)
    return HomeSummary(
        overdue_count=sum(state == "overdue" for _, state in states),
        due_soon_count=sum(state == "due_soon" for _, state in states),
        done_last_7_days=done,
        task_count=len(open_rows),
        member_count=len(members),
        tenant_count=sum(member.role == "tenant" for member in members),
        status=portfolio.home_status(
            has_overdue_must=("must", "overdue") in states,
            set_up=tasks.has_tasks(session, home_id),
        ),
    )
