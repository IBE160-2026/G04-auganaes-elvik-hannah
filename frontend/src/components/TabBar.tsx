// Story 2.2 (decision 13, UX-DR36): the main menu: «Hjem» (Story 7.2, the home screen at "/"),
// «Oppgaver», «Portefølje» when the user has one, and «Innstillinger». Rendered only
// with a session and a loaded Homes list with at least one Home, so it is absent when signed
// out, on sign-in/register, while the Homes load or fail, and for a user without a Home.
// AppShell wraps SessionGate, so this reads the session and Homes itself and never assumes them.
// It only reads the Homes the page loaded (useLoadedHomes), so the list is never fetched twice.
// «Oppgaver» opens the Home in the URL (/hjem/<id>/…), else the Home "/" would open.
// Story 6.1: «Portefølje» between them, only when the server says has_portfolio (a Landlord of two
// or more Homes), so the rule is never repeated here.
// Story 7.3: an icon beside each text. AppShell places the menu by width, TabBar.css styles it.
import { Link, useLocation, useMatch } from 'react-router';
import { pickHome, readLastHome } from '../api/lastHome';
import { useLoadedHomes } from '../api/queries';
import { useSession } from '../api/session';
import { Icon } from './Icon';
import './TabBar.css';

export function TabBar() {
  const session = useSession();
  const homes = useLoadedHomes();
  const inHome = useMatch('/hjem/:homeId/*');
  const { pathname } = useLocation();

  if (!session || !homes.data || homes.data.homes.length === 0) return null;
  const urlHomeId = inHome?.params.homeId;
  const home =
    homes.data.homes.find((h) => h.id === urlHomeId) ?? pickHome(homes.data, readLastHome(session.user.id));
  if (!home) return null;
  const onSettings = pathname === '/innstillinger';
  const onPortfolio = pathname === '/portefolje';

  return (
    <nav className="tab-bar" aria-label="Hovedmeny">
      <ul className="tab-bar__list">
        <li className="tab-bar__item">
          <Link to="/" className="tab-bar__tab" aria-current={pathname === '/' ? 'page' : undefined}>
            <Icon>
              <path d="M3 11 12 3l9 8M5 10v10h14V10M10 20v-6h4v6" />
            </Icon>
            Hjem
          </Link>
        </li>
        <li className="tab-bar__item">
          <Link to={`/hjem/${home.id}`} className="tab-bar__tab" aria-current={inHome ? 'page' : undefined}>
            <Icon>
              <path d="M9 6h11M9 12h11M9 18h11M3 6l1 1 2-2M3 12l1 1 2-2M3 18l1 1 2-2" />
            </Icon>
            Oppgaver
          </Link>
        </li>
        {homes.data.has_portfolio && (
          <li className="tab-bar__item">
            <Link to="/portefolje" className="tab-bar__tab" aria-current={onPortfolio ? 'page' : undefined}>
              <Icon>
                <path d="M3 21V4h11v17M14 9h7v12M2 21h20M7 8h3M7 12h3M7 16h3M17 13h1M17 17h1" />
              </Icon>
              Portefølje
            </Link>
          </li>
        )}
        <li className="tab-bar__item">
          <Link to="/innstillinger" className="tab-bar__tab" aria-current={onSettings ? 'page' : undefined}>
            <Icon>
              <circle cx="12" cy="12" r="3" />
              <path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9 7 7M17 17l2.1 2.1M19.1 4.9 17 7M7 17l-2.1 2.1" />
            </Icon>
            Innstillinger
          </Link>
        </li>
      </ul>
    </nav>
  );
}
