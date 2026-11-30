// Story 2.2 (FR-6, FR-21, UX-DR19/20/36/41): one Task Overview per Home at /hjem/<id>. Every
// Task is listed, Must first, in the server's order (domain/tasks.tasks_of); the frontend never
// re-sorts. Each row shows the Må/Bør badge and the due state in words («Forfalt», «Snart
// forfall») from the server's due_status, so colour is never the only signal. Cold load shows
// skeleton rows, nothing due shows an empty-state text above the list (decisions 2 and 10), and a
// pull from the top or «Oppdater» refetches and announces «Oppdatert» (decision 9).
// Guards come from the server's Homes list: a foreign or unknown id goes to "/", a Home without
// Tasks goes to Task Setup for whoever may set it up, and a Tenant sees the waiting text. Only
// after the guards pass is the Home recorded as last used (decision 12).
// Story 7.2: the onboarding card, the push-blocked note and the leave notice are on the home screen;
// the notice line here is for added and removed Tasks.
// Story 2.4 (FR-7, FR-17, UX-DR32, UX-DR42): each card has a checkbox before its row link (two
// focus stops). A tick completes the Task at once, with no confirmation and no undo; the card
// shows the completion while its next date is «later» (server's completion field). Pending ticks
// are merged over the list (useTasksWithPending), transient failures retry quietly, and a refused
// tick rolls back that card with a visible message in its own aria-live line.
// Story 2.6 (FR-24): «Legg til oppgave» in the header for whoever may adjust Tasks (the server's
// can_adjust_tasks); a Home whose every Task is archived shows «Ingen oppgaver i hjemmet ennå.»
// with the same link, or the Tenant's waiting text, never the «nothing due» text.
import { useEffect, useState, type RefObject } from 'react';
import { Link, Navigate, useParams } from 'react-router';
import { ApiError } from '../api/errors';
import { ROLE_LABELS, type Home } from '../api/homes';
import { recordLastHome } from '../api/lastHome';
import { useHomes, useTasksWithPending, type TaskView } from '../api/queries';
import { useSession } from '../api/session';
import { CLASSIFICATION_LABELS, TASK_MESSAGES } from '../api/tasks';
import { PendingNotice } from '../components/PendingNotice';
import { TaskCard } from '../components/TaskCard';
import { TaskFilter, type TaskFilterValue } from '../components/TaskFilter';
import { HomesLoadError } from './HomesLoadError';
import { useFocusOnMount } from './useFocusOnMount';
import { usePullToRefresh } from './usePullToRefresh';
import './AuthForm.css';
import './TaskOverview.css';

const SKELETON_ROWS = 4;

export function TaskOverview() {
  const { homeId } = useParams();
  const homes = useHomes();

  if (homes.isPending) return <p role="status">Laster …</p>;
  // A failed background refetch keeps the cached data; only a load with nothing to show is an error.
  if (!homes.data) return <HomesLoadError onRetry={() => void homes.refetch()} />;
  const home = homes.data.homes.find((h) => h.id === homeId);
  // Not theirs, gone, or a typo: "/" picks a Home they have (or Create Home).
  if (!home) return <Navigate to="/" replace />;
  // From the server's has_tasks, so the redirect never waits for the tasks request.
  if (!home.has_tasks && home.can_set_up_tasks) {
    return <Navigate to={`/hjem/${home.id}/oppgaveoppsett`} replace />;
  }

  return <Overview key={home.id} home={home} canSwitch={homes.data.homes.length >= 2} />;
}

function Overview({ home, canSwitch }: { home: Home; canSwitch: boolean }) {
  const userId = useSession()?.user.id;
  const titleRef = useFocusOnMount<HTMLHeadingElement>();

  // The guards have passed: this is now the Home "/" opens on this device.
  useEffect(() => {
    recordLastHome(userId, home.id);
  }, [userId, home.id]);

  return (
    <div className="task-overview">
      <PendingNotice className="task-overview__notice" />
      {home.has_tasks ? (
        <TaskSection home={home} titleRef={titleRef} canSwitch={canSwitch} />
      ) : (
        <>
          <Header home={home} titleRef={titleRef} canSwitch={canSwitch} />
          <p className="empty">{TASK_MESSAGES.tenantWaiting}</p>
        </>
      )}
    </div>
  );
}

type HeaderProps = {
  home: Home;
  titleRef: RefObject<HTMLHeadingElement | null>;
  canSwitch: boolean;
  /** Story 2.6: show «Legg til oppgave» (the empty list has its own link). */
  canAdd?: boolean;
  onRefresh?: () => void;
  refreshing?: boolean;
};

// Decision 11: Home name, the caller's Role, «Medlemmer og invitasjon», «Bytt hjem» with two or
// more Homes, and «Oppdater» when there is a list to refresh. Story 7.3: the heading is
// «Oppgaver», with the Home name and Role on the line below.
function Header({ home, titleRef, canSwitch, canAdd, onRefresh, refreshing }: HeaderProps) {
  return (
    <div className="task-overview__header">
      <div className="page__header">
        <h1 ref={titleRef} tabIndex={-1} className="page__title">
          {TASK_MESSAGES.overviewTitle}
        </h1>
        <p className="page__lead">
          {home.name} · {ROLE_LABELS[home.role]}
        </p>
      </div>
      <div className="task-overview__actions">
        <Link to={`/hjem/${home.id}/medlemmer`} className="text-link">
          Medlemmer og invitasjon
        </Link>
        {home.can_broadcast && (
          <Link to={`/hjem/${home.id}/utleier`} className="text-link">
            Send melding til leietakerne
          </Link>
        )}
        {canAdd && (
          <Link to={addTaskPath(home)} className="text-link">
            Legg til oppgave
          </Link>
        )}
        {canSwitch && (
          <Link to="/innstillinger#dine-hjem" className="text-link">
            Bytt hjem
          </Link>
        )}
        {onRefresh && (
          <button
            type="button"
            className="button-secondary"
            aria-busy={refreshing || undefined}
            onClick={onRefresh}
          >
            Oppdater
          </button>
        )}
      </div>
    </div>
  );
}

function isForbidden(error: Error | null): boolean {
  return error instanceof ApiError && error.status === 403;
}

const addTaskPath = (home: Home) => `/hjem/${home.id}/legg-til-oppgave`;

function TaskSection({ home, titleRef, canSwitch }: Omit<HeaderProps, 'onRefresh' | 'refreshing' | 'canAdd'>) {
  const { tasks, views } = useTasksWithPending(home.id);
  const [announcement, setAnnouncement] = useState('');
  const [refreshing, setRefreshing] = useState(false);
  // Story 7.3: not stored, so leaving the page or changing Home shows all again.
  const [filter, setFilter] = useState<TaskFilterValue>('all');
  async function refresh() {
    if (refreshing) return;
    // Cleared first, so a second «Oppdatert» in a row is announced again.
    setAnnouncement('');
    setRefreshing(true);
    const result = await tasks.refetch();
    setRefreshing(false);
    if (result.isError) {
      // A 403 is the global handler's; the guards then route.
      if (!isForbidden(result.error)) setAnnouncement(TASK_MESSAGES.refreshFailed);
    } else {
      setAnnouncement(TASK_MESSAGES.refreshed);
    }
  }

  const { pulled, handlers } = usePullToRefresh(() => void refresh());

  return (
    <>
      <Header
        home={home}
        titleRef={titleRef}
        canSwitch={canSwitch}
        canAdd={home.can_adjust_tasks && views?.length !== 0}
        onRefresh={() => void refresh()}
        refreshing={refreshing}
      />
      {/* Always in the DOM, so the text is announced when it arrives. */}
      <p className="task-overview__visually-hidden" aria-live="polite">
        {announcement}
      </p>
      <section
        className="task-overview__tasks"
        aria-labelledby="task-overview-tasks"
        aria-busy={tasks.isPending || refreshing || undefined}
        {...handlers}
      >
        <h2 id="task-overview-tasks" className="task-overview__visually-hidden">
          Oppgaver
        </h2>
        <p className={`task-overview__pull${pulled ? ' task-overview__pull--ready' : ''}`} aria-hidden="true">
          Slipp for å oppdatere
        </p>
        {!!views?.length && <TaskFilter value={filter} onChange={setFilter} />}
        <TaskListBody home={home} tasks={tasks} views={views} filter={filter} />
      </section>
    </>
  );
}

type TaskListBodyProps = {
  home: Home;
  tasks: ReturnType<typeof useTasksWithPending>['tasks'];
  views: TaskView[] | undefined;
  filter: TaskFilterValue;
};

function TaskListBody({ home, tasks, views, filter }: TaskListBodyProps) {
  if (views?.length === 0) {
    // Every Task archived: setup has run, so setup is not offered again (has_tasks).
    return (
      <div className="empty task-overview__no-tasks">
        <p>{home.can_adjust_tasks ? TASK_MESSAGES.noTasks : TASK_MESSAGES.tenantNoTasks}</p>
        {home.can_adjust_tasks && (
          <Link to={addTaskPath(home)} className="text-link">
            Legg til oppgave
          </Link>
        )}
      </div>
    );
  }
  if (views) {
    // A card ticked a moment ago is done, whatever its old due state. Judged on every Task, so
    // the filter never claims that nothing is due while it hides one that is.
    const nothingDue = views.every((task) => task.pending || task.due_status === 'later');
    // Hides only: the server's order is kept (Må first, FR-6). A hidden card stays mounted, so
    // the message of a refused tick is still there when it shows again.
    const hides = (task: TaskView) => filter !== 'all' && task.classification !== filter;
    return (
      <>
        {nothingDue && (
          <p className="empty">
            {home.role === 'landlord' ? TASK_MESSAGES.nothingDueLandlord : TASK_MESSAGES.nothingDueHousehold}
          </p>
        )}
        {filter !== 'all' && views.every(hides) && (
          <p className="empty">{TASK_MESSAGES.noneOfClass(CLASSIFICATION_LABELS[filter])}</p>
        )}
        <ul className="task-overview__list">
          {views.map((task) => (
            <li key={task.id} hidden={hides(task)}>
              <TaskCard home={home} task={task} />
            </li>
          ))}
        </ul>
      </>
    );
  }
  if (tasks.isError) {
    // A 403 shows nothing inline: the global handler refetches and the guards route.
    if (isForbidden(tasks.error)) return null;
    return (
      <>
        <p className="auth-form__error" role="alert">
          {TASK_MESSAGES.loadFailed}
        </p>
        <button
          type="button"
          className="button-secondary"
          aria-label="Prøv å hente oppgavene igjen"
          onClick={() => void tasks.refetch()}
        >
          Prøv igjen
        </button>
      </>
    );
  }
  return (
    <>
      <p className="task-overview__visually-hidden">Henter oppgaver …</p>
      <ul className="task-overview__list" aria-hidden="true" data-testid="task-skeleton">
        {Array.from({ length: SKELETON_ROWS }, (_, index) => (
          <li key={index} className="task-overview__skeleton-row" />
        ))}
      </ul>
    </>
  );
}
