"""The counts on a Home's home screen (Story 7.2, FR-27).

Home-scoped and open to every Role, since each number is of something every Member can already
see: the Tasks and the Members list.
"""

from fastapi import APIRouter, status
from pydantic import BaseModel

from app.clock import utc_today
from app.domain import home_summary, portfolio
from app.routes.deps import AnyMember, ErrorOut, SessionDep

router = APIRouter(prefix="/homes", tags=["homes"])


class HomeSummaryOut(BaseModel):
    overdue_count: int
    due_soon_count: int
    # Completions dated today or the six days before (UTC), of Tasks that are not archived.
    done_last_7_days: int
    task_count: int
    member_count: int
    tenant_count: int
    status: portfolio.PortfolioStatus


@router.get(
    "/{home_id}/summary",
    responses={
        status.HTTP_403_FORBIDDEN: {
            "model": ErrorOut,
            "description": "Not a Member of this Home, or no such Home",
        }
    },
)
def get_summary(member: AnyMember, session: SessionDep) -> HomeSummaryOut:
    summary = home_summary.summary_of(session, member.home_id, utc_today())
    return HomeSummaryOut(**summary._asdict())
