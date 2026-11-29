"""Story 7.2 (FR-27): the counts on the home screen."""

import uuid
from datetime import UTC, date, datetime, time, timedelta

from fastapi.testclient import TestClient
from sqlmodel import Session, select

from app.clock import utc_today
from app.domain import home_summary, homes
from app.models.membership import Membership
from app.models.task import Task, TaskInstance
from app.models.user import User
from tests.helpers import auth_for, new_user

TODAY = date(2026, 11, 29)


def household(session: Session) -> tuple[User, User, uuid.UUID]:
    mari, jonas = new_user(session, "Mari"), new_user(session, "Jonas")
    created = homes.create_home(session, mari, name="Hjemme", type="household")
    homes.add_member(session, created.home, jonas)
    return mari, jonas, created.home.id


def add_task(
    session: Session,
    home_id: uuid.UUID,
    name: str,
    due_on: date,
    classification: str = "must",
    archived: bool = False,
    completed: list[tuple[User, date, time]] | None = None,
) -> None:
    task = Task(home_id=home_id, name=name, classification=classification, frequency_days=7)
    if archived:
        task.archived_at = datetime.combine(TODAY, time.min, UTC)
    session.add(task)
    session.flush()
    for user, day, at in completed or []:
        session.add(
            TaskInstance(
                task_id=task.id,
                due_on=day,
                completed_at=datetime.combine(day, at, UTC),
                completed_by_user_id=user.id,
            )
        )
    session.add(TaskInstance(task_id=task.id, due_on=due_on))
    session.commit()


def summary(session: Session, home_id: uuid.UUID) -> home_summary.HomeSummary:
    return home_summary.summary_of(session, home_id, TODAY)


def test_overdue_and_due_soon_leave_out_later_and_archived(session: Session) -> None:
    _, _, home_id = household(session)
    add_task(session, home_id, "Forfalt", TODAY - timedelta(days=1))
    add_task(session, home_id, "I dag", TODAY, "should")
    add_task(session, home_id, "Om tre", TODAY + timedelta(days=3))
    add_task(session, home_id, "Om fire", TODAY + timedelta(days=4))
    add_task(session, home_id, "Fjernet", TODAY - timedelta(days=9), archived=True)

    result = summary(session, home_id)

    assert (result.overdue_count, result.due_soon_count, result.task_count) == (1, 2, 4)


def test_done_counts_today_and_the_six_days_before(session: Session) -> None:
    mari, _, home_id = household(session)
    later = TODAY + timedelta(days=30)
    start, end = time(0, 0), time(23, 59, 59)
    add_task(
        session,
        home_id,
        "Inne",
        later,
        completed=[(mari, TODAY, end), (mari, TODAY - timedelta(days=6), start)],
    )
    add_task(
        session,
        home_id,
        "Ute",
        later,
        completed=[
            (mari, TODAY - timedelta(days=7), end),
            (mari, TODAY + timedelta(days=1), start),
        ],
    )
    add_task(session, home_id, "Fjernet", later, archived=True, completed=[(mari, TODAY, start)])

    result = summary(session, home_id)
    # The completed instances are history, not Tasks: two active Tasks, none due.
    assert (result.done_last_7_days, result.task_count, result.overdue_count) == (2, 2, 0)


def test_another_home_does_not_change_the_counts(session: Session) -> None:
    mari, _, home_id = household(session)
    other = new_user(session, "Kari")
    elsewhere = homes.create_home(session, other, name="Annet", type="household").home.id
    add_task(
        session,
        elsewhere,
        "Forfalt",
        TODAY - timedelta(days=1),
        completed=[(other, TODAY, time(9))],
    )
    add_task(
        session, home_id, "Senere", TODAY + timedelta(days=30), completed=[(mari, TODAY, time(9))]
    )

    result = summary(session, home_id)

    assert (result.task_count, result.overdue_count, result.done_last_7_days) == (1, 0, 1)


def test_a_former_member_is_not_counted_but_their_completion_is(session: Session) -> None:
    _, jonas, home_id = household(session)
    add_task(
        session, home_id, "Gulv", TODAY + timedelta(days=7), completed=[(jonas, TODAY, time(9))]
    )
    assert summary(session, home_id).member_count == 2

    row = session.exec(select(Membership).where(Membership.user_id == jonas.id)).one()
    homes.leave(session, row)

    result = summary(session, home_id)
    assert (result.member_count, result.done_last_7_days) == (1, 1)


def test_status_follows_the_portfolio_rule(session: Session) -> None:
    kari, anders = new_user(session, "Kari"), new_user(session, "Anders")
    created = homes.create_home(session, kari, name="Storgata 12", type="landlord")
    homes.add_member(session, created.home, anders)
    home_id = created.home.id
    assert summary(session, home_id).status == "not_set_up"

    add_task(session, home_id, "Bør, forfalt", TODAY - timedelta(days=2), "should")
    assert summary(session, home_id).status == "on_track"

    add_task(session, home_id, "Må, forfalt", TODAY - timedelta(days=1))
    result = summary(session, home_id)
    assert (result.status, result.tenant_count, result.member_count) == ("behind", 1, 2)

    # Every Task removed: still set up, so «on track», as in the Portfolio.
    for task in session.exec(select(Task).where(Task.home_id == home_id)).all():
        task.archived_at = datetime.combine(TODAY, time.min, UTC)
    session.commit()
    result = summary(session, home_id)
    assert (result.status, result.task_count) == ("on_track", 0)


def test_the_route_answers_a_member_and_refuses_everyone_else(
    client: TestClient, session: Session
) -> None:
    mari, _, home_id = household(session)
    stranger = new_user(session, "Fremmed")
    add_task(session, home_id, "Forfalt", utc_today() - timedelta(days=1))

    answer = client.get(f"/api/homes/{home_id}/summary", headers=auth_for(client, mari.email))
    refused = client.get(f"/api/homes/{home_id}/summary", headers=auth_for(client, stranger.email))

    assert answer.status_code == 200
    assert (answer.json()["overdue_count"], answer.json()["member_count"]) == (1, 2)
    assert refused.status_code == 403
    assert client.get(f"/api/homes/{home_id}/summary").status_code == 401


def test_the_route_is_open_to_tenant_and_landlord_but_not_a_former_member(
    client: TestClient, session: Session
) -> None:
    kari, anders = new_user(session, "Kari"), new_user(session, "Anders")
    home = homes.create_home(session, kari, name="Storgata 12", type="landlord").home
    homes.add_member(session, home, anders)
    url = f"/api/homes/{home.id}/summary"
    tenant = auth_for(client, anders.email)

    assert client.get(url, headers=auth_for(client, kari.email)).status_code == 200
    assert client.get(url, headers=tenant).status_code == 200

    row = session.exec(select(Membership).where(Membership.user_id == anders.id)).one()
    homes.leave(session, row)
    assert client.get(url, headers=tenant).status_code == 403
