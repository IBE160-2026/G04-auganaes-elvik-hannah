// Story 7.3 (FR-6): «Alle / Må / Bør» on the Task Overview. It only hides Tasks; the server's
// order stays, and the choice is plain state in the page, never stored.
import { CLASSIFICATION_LABELS, TASK_MESSAGES, type Classification } from '../api/tasks';
import './TaskFilter.css';

export type TaskFilterValue = 'all' | Classification;

const CHOICES: readonly [TaskFilterValue, string][] = [
  ['all', TASK_MESSAGES.filterAll],
  ['must', CLASSIFICATION_LABELS.must],
  ['should', CLASSIFICATION_LABELS.should],
];

export function TaskFilter({ value, onChange }: { value: TaskFilterValue; onChange: (value: TaskFilterValue) => void }) {
  return (
    <div className="task-filter" role="group" aria-label={TASK_MESSAGES.filterName}>
      {CHOICES.map(([choice, label]) => (
        <button
          key={choice}
          type="button"
          className="task-filter__choice"
          aria-pressed={value === choice}
          onClick={() => onChange(choice)}
        >
          {label}
        </button>
      ))}
    </div>
  );
}
