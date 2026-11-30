// Story 7.2 (FR-27): "/" is the home screen of the Home that pickHome chooses (the most recently
// used on this device, else the one the user lives in, else the first). Story 1.3: without a Home
// it still sends the user to Create Home. Opening "/" records nothing; the Task Overview does, and so does joining by invite link.
// A Household Member or Tenant sees the counts, «Neste opp» and shortcuts; a Landlord sees the
// Landlord Homes with status and shortcuts for the chosen one. The counts come from the server
// (domain/home_summary), and the shortcuts follow the Home's server flags.
// Here since Story 7.2: the onboarding card, the push-blocked note and the Story 1.8 leave notice.
import { useState, type ReactNode } from 'react';
import { Link, Navigate } from 'react-router';
import { ROLE_LABELS, type Home, type Homes } from '../api/homes';
import { pickHome, readLastHome } from '../api/lastHome';
import { useHomes, useMe, useSummaries, useSummary, useTasksWithPending } from '../api/queries';
import { useSession } from '../api/session';
import {
  SUMMARY_MESSAGES,
  firstName,
  memberCountText,
  taskCountText,
  tenantCountText,
} from '../api/summary';
import { TASK_MESSAGES } from '../api/tasks';
import { DeniedPushNote } from '../components/DeniedPushNote';
import { GuideCard } from '../components/GuideCard';
import { PendingNotice } from '../components/PendingNotice';
import { Shortcut } from '../components/Shortcut';
import { StatusTag } from '../components/StatusTag';
import { TaskCard } from '../components/TaskCard';
import { HomesLoadError } from './HomesLoadError';
import { useFocusOnMount } from './useFocusOnMount';
import './AuthForm.css';
import './HomePage.css';

const NEXT_UP = 2;

export function HomePage() {
  const userId = useSession()?.user.id;
  const homes = useHomes();

  if (homes.isPending) return <p role="status">Laster …</p>;
  // A failed background refetch keeps the cached data; only a load with nothing to show is an error.
  if (!homes.data) return <HomesLoadError onRetry={() => void homes.refetch()} />;
  const home = pickHome(homes.data, readLastHome(userId));
  // Only a loaded, empty list sends the user to Create Home.
  if (!home) return <Navigate to="/nytt-hjem" replace />;
  return <HomeScreen key={home.id} home={home} homes={homes.data} />;
}

function HomeScreen({ home, homes }: { home: Home; homes: Homes }) {
  const titleRef = useFocusOnMount<HTMLHeadingElement>();
  const me = useMe();
  const landlord = home.role === 'landlord';
  const rentals = homes.homes.filter((other) => other.role === 'landlord');
  // Everything the view above does not already show.
  const shown: readonly Home[] = landlord ? rentals : [home];
  const others = homes.homes.filter((other) => !shown.includes(other));

  return (
    <div className="home-screen">
      <header className="home-screen__header">
        <PendingNotice className="home-screen__notice" />
        <h1 ref={titleRef} tabIndex={-1} className="home-screen__title">
          {SUMMARY_MESSAGES.greeting(firstName(me.data?.name ?? ''))}
        </h1>
        <p className="home-screen__meta">{landlord ? ROLE_LABELS.landlord : home.name}</p>
      </header>
      {landlord ? (
        <LandlordView home={home} rentals={rentals} hasPortfolio={homes.has_portfolio} />
      ) : (
        <MemberView home={home} />
      )}
      {others.length > 0 && (
        <section className="home-screen__others" aria-labelledby="home-others">
          <h2 id="home-others" className="home-screen__subtitle">
            {SUMMARY_MESSAGES.otherHomes}
          </h2>
          <ul className="home-screen__list">
            {others.map((other) => (
              <li key={other.id}>
                <Link to={`/hjem/${other.id}`} className="home-screen__link">
                  {other.name}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}

/** A Household Member's or Tenant's view of the one Home. */
function MemberView({ home }: { home: Home }) {
  const summary = useSummary(home.id);
  return (
    <>
      <div className="home-screen__main">
        {home.role === 'tenant' && home.can_view_guide && <GuideCard home={home} />}
        {home.has_tasks ? (
          <>
            <StatusCard summary={summary} />
            <NextUp home={home} />
          </>
        ) : home.can_set_up_tasks ? (
          <Link to={`/hjem/${home.id}/oppgaveoppsett`} className="home-screen__link">
            {SUMMARY_MESSAGES.setUp}
          </Link>
        ) : (
          <p className="home-screen__meta">{TASK_MESSAGES.tenantWaiting}</p>
        )}
      </div>
      <nav className="home-screen__side" aria-label="Snarveier">
        <ul className="home-screen__tiles">
          <Shortcut
            to={`/hjem/${home.id}`}
            icon="tasks"
            label="Oppgaver"
            detail={summary.data && taskCountText(summary.data.task_count)}
          />
          <Shortcut
            to={`/hjem/${home.id}/medlemmer`}
            icon="members"
            label="Medlemmer"
            detail={summary.data && memberCountText(summary.data.member_count)}
          />
          {home.has_tasks && home.can_adjust_tasks ? (
            <Shortcut to={`/hjem/${home.id}/legg-til-oppgave`} icon="add" label="Ny oppgave" />
          ) : (
            home.can_view_guide && <Shortcut to={`/hjem/${home.id}/velkommen`} icon="guide" label="Velkomstguide" />
          )}
          <Shortcut to="/innstillinger" icon="settings" label="Innstillinger" />
        </ul>
      </nav>
    </>
  );
}

function LoadFailed({ onRetry, label, children }: { onRetry: () => void; label: string; children: ReactNode }) {
  return (
    <div className="home-screen__failed">
      <p className="auth-form__error" role="alert">
        {children}
      </p>
      <button type="button" className="home-screen__retry" aria-label={label} onClick={onRetry}>
        Prøv igjen
      </button>
    </div>
  );
}

function StatusCard({ summary }: { summary: ReturnType<typeof useSummary> }) {
  if (!summary.data) {
    if (!summary.isError) return <div className="home-screen__skeleton" data-testid="summary-skeleton" />;
    return (
      <LoadFailed label="Prøv igjen å hente tallene" onRetry={() => void summary.refetch()}>
        {SUMMARY_MESSAGES.loadFailed}
      </LoadFailed>
    );
  }
  const numbers = [
    [summary.data.overdue_count, SUMMARY_MESSAGES.overdue],
    [summary.data.due_soon_count, SUMMARY_MESSAGES.dueSoon],
    [summary.data.done_last_7_days, SUMMARY_MESSAGES.done],
  ] as const;
  return (
    <section className="home-screen__status" aria-labelledby="home-status">
      <h2 id="home-status" className="home-screen__status-title">
        {SUMMARY_MESSAGES.attention}
      </h2>
      <ul className="home-screen__numbers" role="list">
        {numbers.map(([count, label]) => (
          <li key={label}>
            <strong className="home-screen__number">{count}</strong> {label}
          </li>
        ))}
      </ul>
    </section>
  );
}

/**
 * The first urgent Tasks in the server's order (Må first), at most NEXT_UP. From the first tick
 * the same cards stay in the same places, the ticked one shown as completed, until the page is
 * left (decision, 2026-11-29), also when a refetch re-sorts the list.
 */
function NextUp({ home }: { home: Home }) {
  const { tasks, views } = useTasksWithPending(home.id);
  const [frozen, setFrozen] = useState<readonly string[] | null>(null);

  let body: ReactNode;
  if (views) {
    // If every frozen card has since been removed, the urgent ones show again.
    const kept = frozen?.flatMap((id) => views.filter((task) => task.id === id)) ?? [];
    const shown = kept.length ? kept : views.filter((task) => task.due_status !== 'later').slice(0, NEXT_UP);
    const freeze = () => setFrozen(kept.length ? frozen : shown.map((task) => task.id));
    body = shown.length ? (
      <ul className="home-screen__list">
        {shown.map((task) => (
          <li key={task.id}>
            <TaskCard home={home} task={task} onTick={freeze} />
          </li>
        ))}
      </ul>
    ) : (
      <p className="home-screen__empty">{SUMMARY_MESSAGES.nothingUrgent}</p>
    );
  } else if (tasks.isError) {
    body = (
      <LoadFailed label="Prøv igjen å hente oppgavene" onRetry={() => void tasks.refetch()}>
        {TASK_MESSAGES.loadFailed}
      </LoadFailed>
    );
  } else {
    body = <div className="home-screen__skeleton" data-testid="next-skeleton" />;
  }

  return (
    <section className="home-screen__next" aria-labelledby="home-next">
      <h2 id="home-next" className="home-screen__subtitle">
        {SUMMARY_MESSAGES.nextUp}
      </h2>
      <DeniedPushNote views={views} />
      {body}
    </section>
  );
}

/** The Landlord's Homes with status, and shortcuts for the chosen one. */
function LandlordView({ home, rentals, hasPortfolio }: { home: Home; rentals: Home[]; hasPortfolio: boolean }) {
  const summaries = useSummaries(rentals.map((rental) => rental.id));
  const { views } = useTasksWithPending(home.id);
  const failed = summaries.filter((summary) => summary.isError && !summary.data);

  return (
    <>
      <section className="home-screen__main" aria-labelledby="home-rentals">
        <h2 id="home-rentals" className="home-screen__subtitle">
          {SUMMARY_MESSAGES.landlordHomes}
        </h2>
        <DeniedPushNote views={views} />
        <ul className="home-screen__list">
          {rentals.map((rental, index) => {
            const summary = summaries[index].data;
            return (
              <li key={rental.id}>
                <Link to={`/hjem/${rental.id}`} className="home-screen__rental">
                  <span className="home-screen__rental-name">{rental.name}</span>
                  {!summary && !summaries[index].isError && (
                    <span className="home-screen__tile-detail">{SUMMARY_MESSAGES.loading}</span>
                  )}
                  {summary && (
                    <>
                      <span className="home-screen__tile-detail">{tenantCountText(summary.tenant_count)}</span>
                      <StatusTag status={summary.status} />
                    </>
                  )}
                </Link>
              </li>
            );
          })}
        </ul>
        {failed.length > 0 && (
          <LoadFailed label="Prøv igjen å hente tallene" onRetry={() => failed.forEach((s) => void s.refetch())}>
            {SUMMARY_MESSAGES.loadFailed}
          </LoadFailed>
        )}
        {!home.has_tasks && home.can_set_up_tasks && (
          <Link to={`/hjem/${home.id}/oppgaveoppsett`} className="home-screen__link">
            {SUMMARY_MESSAGES.setUpFor(home.name)}
          </Link>
        )}
      </section>
      <nav className="home-screen__side" aria-labelledby="home-shortcuts">
        <h2 id="home-shortcuts" className="home-screen__subtitle">
          {SUMMARY_MESSAGES.shortcutsFor(home.name)}
        </h2>
        <ul className="home-screen__tiles">
          {home.can_broadcast && <Shortcut to={`/hjem/${home.id}/utleier#melding`} icon="message" label="Send melding" />}
          <Shortcut to={`/hjem/${home.id}/medlemmer`} icon="members" label="Medlemmer" />
          {home.can_broadcast && <Shortcut to={`/hjem/${home.id}/utleier`} icon="settings" label="Administrer" />}
          {hasPortfolio && <Shortcut to="/portefolje" icon="portfolio" label="Portefølje" />}
        </ul>
      </nav>
    </>
  );
}
