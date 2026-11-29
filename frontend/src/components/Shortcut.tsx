// Story 7.2: a shortcut tile on the home screen. The icon is decoration beside the label.
import type { ReactNode } from 'react';
import { Link } from 'react-router';

const ICONS = {
  tasks: <path d="M9 6h11M9 12h11M9 18h11M3 6l1 1 2-2M3 12l1 1 2-2M3 18l1 1 2-2" />,
  members: (
    <>
      <circle cx="9" cy="8" r="3.5" />
      <path d="M2.5 20c.5-4 3-6 6.5-6s6 2 6.5 6M16 5a3.5 3.5 0 0 1 0 6.5M18 14.5c2 .8 3.2 2.5 3.5 5.5" />
    </>
  ),
  add: <path d="M12 5v14M5 12h14" />,
  guide: <path d="M4 5h7v15H4zM13 5h7v15h-7z" />,
  settings: (
    <>
      <circle cx="12" cy="12" r="3" />
      <path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2" />
    </>
  ),
  message: <path d="M3 10v4h4l9 5V5l-9 5zM19 9a4 4 0 0 1 0 6" />,
  portfolio: <path d="M4 20V10M10 20V4M16 20v-7M22 20H2" />,
} satisfies Record<string, ReactNode>;

type Props = { to: string; icon: keyof typeof ICONS; label: string; detail?: string };

export function Shortcut({ to, icon, label, detail }: Props) {
  return (
    <li>
      <Link to={to} className="home-screen__tile">
        <svg
          className="home-screen__tile-icon"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.9"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
          focusable="false"
        >
          {ICONS[icon]}
        </svg>
        <span className="home-screen__tile-label">{label}</span>
        {detail && <span className="home-screen__tile-detail">{detail}</span>}
      </Link>
    </li>
  );
}
