import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { Icon } from './Icon';
import { TabBar } from './TabBar';
import { useMediaQuery } from './useMediaQuery';
import './AppShell.css';

type AppShellProps = {
  children: ReactNode;
};

// The desktop breakpoint, 64 em (1024 CSS px), also written in AppShell.css and TabBar.css.
const DESKTOP_EM = 64;
const DESKTOP = `(min-width: ${DESKTOP_EM}em)`;

/**
 * Responsive shell shared by every screen (Story 1.1, FR-21). Story 2.2: the «Husly» wordmark is
 * a real link to "/". The menu (TabBar, which decides itself whether to show) follows main, and
 * from the desktop width it is in the header instead (Story 7.3). It is moved in the DOM, not with
 * CSS, so Tab reaches it where it is seen.
 */
export function AppShell({ children }: AppShellProps) {
  const desktop = useMediaQuery(DESKTOP);

  return (
    <div className="app-shell">
      <a className="app-shell__skip-link" href="#hovedinnhold">
        Hopp til hovedinnhold
      </a>
      <header className="app-shell__header">
        <div className="app-shell__header-inner">
          <Link to="/" className="app-shell__brand">
            <span className="app-shell__mark">
              <Icon>
                <path d="M3 11 12 3l9 8M5 10v10h14V10M10 20v-6h4v6" />
              </Icon>
            </span>
            Husly
          </Link>
          {desktop && <TabBar />}
        </div>
      </header>
      <main id="hovedinnhold" className="app-shell__main" tabIndex={-1}>
        {children}
      </main>
      {!desktop && <TabBar />}
    </div>
  );
}
