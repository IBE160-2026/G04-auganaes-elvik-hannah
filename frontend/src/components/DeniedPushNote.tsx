// Moved from the Task Overview to the home screen in Story 7.2 (FR-27).
import { useState } from 'react';
import { PUSH_MESSAGES, isPushDenied, readNoteDismissed, recordNoteDismissed } from '../api/push';
import type { TaskView } from '../api/queries';
import { useSession } from '../api/session';
import './DeniedPushNote.css';

/**
 * Story 3.1 (UX-DR31): when push is blocked and a Task is overdue or due soon (the server's
 * due_status, never the browser's clock), one inline note says reminders will not arrive. It is
 * not a modal, can be closed, and once closed it stays closed for this user on this device.
 */
export function DeniedPushNote({ views }: { views: TaskView[] | undefined }) {
  const userId = useSession()?.user.id;
  const [dismissed, setDismissed] = useState(() => readNoteDismissed(userId));
  const somethingDue = views?.some((task) => !task.pending && task.due_status !== 'later') ?? false;
  if (dismissed || !somethingDue || !isPushDenied()) return null;
  return (
    <aside className="push-note" aria-label="Om varsler">
      <p>{PUSH_MESSAGES.deniedNote}</p>
      <button
        type="button"
        className="push-note__close"
        onClick={() => {
          recordNoteDismissed(userId);
          setDismissed(true);
        }}
      >
        {PUSH_MESSAGES.dismissNote}
      </button>
    </aside>
  );
}
