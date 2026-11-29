// Story 7.1 (FR-26): what Husly is, shown beside the sign-in and register forms. «full» is the
// sign-in page (it owns the h1 and the three points); «short» keeps the register form close.
// The icons are decoration, since each stands beside its own text.
import type { ReactNode } from 'react';
import './WelcomeIntro.css';

const TITLE = 'Velkommen til Husly';
const LEAD = 'Hold orden på oppgavene hjemme som ellers blir glemt.';

const POINTS: { title: string; text: string; icon: ReactNode }[] = [
  {
    title: 'Må og bør',
    text: 'Se hva som haster, og når det sist ble gjort.',
    icon: <path d="M9 6h11M9 12h11M9 18h11M3 6l1 1 2-2M3 12l1 1 2-2M3 18l1 1 2-2" />,
  },
  {
    title: 'Sammen eller i leie',
    text: 'Del på jobben, eller følg opp leietakere.',
    icon: (
      <>
        <circle cx="9" cy="8" r="3.5" />
        <path d="M2.5 20c.5-4 3-6 6.5-6s6 2 6.5 6M16 5a3.5 3.5 0 0 1 0 6.5M18 14.5c2 .8 3.2 2.5 3.5 5.5" />
      </>
    ),
  },
  {
    title: 'Påminnelser og KI-hjelp',
    text: 'Få varsel i tide og svar på hvordan.',
    icon: <path d="M6 10a6 6 0 0 1 12 0c0 5 2 6 2 7H4c0-1 2-2 2-7M10 20a2 2 0 0 0 4 0" />,
  },
];

export function WelcomeIntro({ variant }: { variant: 'full' | 'short' }) {
  const full = variant === 'full';
  return (
    <div className="welcome-intro">
      {full ? <h1 className="welcome-intro__title">{TITLE}</h1> : <p className="welcome-intro__title">{TITLE}</p>}
      <p className="welcome-intro__lead">{LEAD}</p>
      {full && (
        // Safari drops the list semantics of a list without markers unless the role is stated.
        <ul className="welcome-intro__points" role="list">
          {POINTS.map((point) => (
            <li key={point.title} className="welcome-intro__point">
              <span className="welcome-intro__icon">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.9"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                  focusable="false"
                >
                  {point.icon}
                </svg>
              </span>
              <div>
                <strong className="welcome-intro__point-title">{point.title}</strong>
                <p>{point.text}</p>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
