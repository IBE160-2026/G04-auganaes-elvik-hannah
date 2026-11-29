// Story 2.4: one Task as a card with its checkbox and row link, shared by the Task Overview and,
// since Story 7.2, «Neste opp» on the home screen, so both tick by the same rules.
import { useRef } from 'react';
import { Link } from 'react-router';
import { ApiError } from '../api/errors';
import type { Home } from '../api/homes';
import { useCompleteTask, type TaskView } from '../api/queries';
import {
  PENDING_COMPLETION_TEXT,
  TASK_MESSAGES,
  checkboxLabel,
  completedLabel,
  completionText,
  dueText,
} from '../api/tasks';
import { Badge } from './Badge';
import './TaskCard.css';

type Props = {
  home: Home;
  task: TaskView;
  /** Story 7.2: told when the user ticks, so «Neste opp» can keep the card in place. */
  onTick?: (taskId: string) => void;
};

/** Story 2.4: the message for a refused tick, or null when another part of the app handles it. */
function completeError(error: Error | null, name: string): string | null {
  if (!error) return null;
  // 403: the global handler refetches and the guards route.
  if (error instanceof ApiError && error.status === 403) return null;
  return TASK_MESSAGES.completeFailed(name);
}

// Story 2.4: the checkbox, then the row link to Task Detail (two focus stops).
export function TaskCard({ home, task, onTick }: Props) {
  const complete = useCompleteTask(home.id);
  // Set at once, so a double tap before the next render sends one request.
  const sending = useRef(false);
  const done = task.pending || task.completion !== null;
  const needsPhoto = home.role === 'tenant' && task.requires_photo_evidence && !done;
  const note = task.pending ? PENDING_COMPLETION_TEXT : task.completion && completionText(task.completion);
  // Done meanwhile (another Member, or a later tick): nothing left to report.
  const error = done ? null : completeError(complete.error, task.name);

  // Decision 3 (no undo): a completed box stays checked. It is controlled, so ignoring the
  // change is enough; React puts the DOM back to checked. (preventDefault on the click would
  // leave the DOM unchecked: React's restore and the browser's both run.)
  function tick() {
    if (done || sending.current) return;
    sending.current = true;
    onTick?.(task.id);
    complete.mutate(task, {
      onSettled: () => {
        sending.current = false;
      },
    });
  }

  return (
    <div className={`task-card__card${done ? ' task-card__card--done' : ''}`}>
      <div className="task-card__card-main">
        {needsPhoto ? (
          // Story 4.2 (FR-18): a Tenant cannot tick this one; the photo is uploaded on Task Detail.
          <Link to={`/hjem/${home.id}/oppgaver/${task.id}`} className="task-card__photo">
            Last opp bilde
          </Link>
        ) : (
        /* A label, so the whole 44×44 area ticks the box, not only the drawn box. */
        <label className="task-card__check">
          <input
            type="checkbox"
            checked={done}
            aria-label={done ? completedLabel(task.name) : checkboxLabel(task.name)}
            aria-disabled={done || undefined}
            onChange={tick}
          />
        </label>
        )}
        <Link to={`/hjem/${home.id}/oppgaver/${task.id}`} className="task-card__row">
          <span className="task-card__row-top">
            <span className="task-card__name">{task.name}</span>
            <Badge classification={task.classification} />
          </span>
          {note ? (
            <span className="task-card__done">{note}</span>
          ) : (
            <span className={`task-card__due task-card__due--${task.due_status}`}>{dueText(task)}</span>
          )}
        </Link>
      </div>
      {/* Always in the DOM, so a refused tick is announced; empty and hidden otherwise. */}
      <p className="task-card__card-error" aria-live="polite">
        {error}
      </p>
    </div>
  );
}
