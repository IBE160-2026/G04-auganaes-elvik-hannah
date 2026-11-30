// Story 1.1 (FR-21): the shell's landmarks and skip link.
// Story 2.2 (decision 13): the «Husly» wordmark links to "/", and the tab bar shows only with a
// session and a loaded Homes list with at least one Home.
// Story 7.3: the menu follows main below the desktop width and is in the header from it.
import { QueryClientProvider } from '@tanstack/react-query';
import { act, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { ReactNode } from 'react';
import { MemoryRouter } from 'react-router';
import { createQueryClient, useHomes } from '../api/queries';
import { setSession } from '../api/session';
import { OLA, OLAS_HOME, fakeApi, homesResponse, json, resetApi } from '../test-utils/fakeApi';
import { AppShell } from './AppShell';

function renderShell(children: ReactNode, path = '/') {
  return render(
    <QueryClientProvider client={createQueryClient()}>
      <MemoryRouter initialEntries={[path]}>
        <AppShell>{children}</AppShell>
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

// Like every signed-in page: loads the Homes list, which the tab bar only reads.
function Page() {
  useHomes();
  return <p>Innhold</p>;
}

function signIn() {
  setSession({ accessToken: 'a1', user: OLA });
}

// jsdom matches no media query by default (test-setup.ts): the menu is below main. This fakes the
// desktop query and lets a test cross the breakpoint.
const originalMatchMedia = window.matchMedia;
function fakeViewport(startsDesktop: boolean) {
  let desktop = startsDesktop;
  const listeners = new Set<() => void>();
  window.matchMedia = ((query: string) => ({
    ...originalMatchMedia(query),
    get matches() {
      return desktop && query === '(min-width: 64em)';
    },
    addEventListener: (_type: string, listener: () => void) => listeners.add(listener),
    removeEventListener: (_type: string, listener: () => void) => listeners.delete(listener),
  })) as unknown as typeof window.matchMedia;
  return (next: boolean) =>
    act(() => {
      desktop = next;
      listeners.forEach((listener) => listener());
    });
}

afterEach(() => {
  window.matchMedia = originalMatchMedia;
  resetApi();
});

describe('AppShell', () => {
  it('has one banner and one main landmark, with children inside main', () => {
    renderShell(<p>Innhold</p>);

    expect(screen.getAllByRole('banner')).toHaveLength(1);
    const main = screen.getByRole('main');
    expect(screen.getAllByRole('main')).toHaveLength(1);
    expect(main).toContainElement(screen.getByText('Innhold'));
  });

  it('skip link points at main, which can take focus', () => {
    renderShell('Innhold');

    const link = screen.getByRole('link', { name: 'Hopp til hovedinnhold' });
    const main = screen.getByRole('main');
    expect(link).toHaveAttribute('href', `#${main.id}`);
    expect(main.id).not.toBe('');
    expect(main).toHaveAttribute('tabindex', '-1');
  });

  it('makes the «Husly» wordmark a real link to "/", also signed out', () => {
    renderShell('Innhold', '/logg-inn');

    const brand = within(screen.getByRole('banner')).getByRole('link', { name: 'Husly' });
    expect(brand.tagName).toBe('A');
    expect(brand).toHaveAttribute('href', '/');
  });
});

describe('Tab bar', () => {
  it('is absent when signed out', () => {
    fakeApi({});
    renderShell(<Page />, '/logg-inn');
    expect(screen.queryByRole('navigation', { name: 'Hovedmeny' })).not.toBeInTheDocument();
  });

  it('is absent while the Homes load', async () => {
    const server = fakeApi({ 'GET /api/homes': () => new Promise<Response>(() => {}) });
    signIn();
    renderShell(<Page />);
    await vi.waitFor(() => expect(server.calls('GET', '/api/homes')).toHaveLength(1));
    expect(screen.queryByRole('navigation', { name: 'Hovedmeny' })).not.toBeInTheDocument();
  });

  it('is absent when the Homes fail to load', async () => {
    const server = fakeApi({ 'GET /api/homes': () => json(500, { detail: 'x' }) });
    signIn();
    renderShell(<Page />);
    await vi.waitFor(() => expect(server.calls('GET', '/api/homes')).toHaveLength(1));
    await new Promise((resolve) => setTimeout(resolve, 20));
    expect(screen.queryByRole('navigation', { name: 'Hovedmeny' })).not.toBeInTheDocument();
  });

  it('is absent for a user without a Home', async () => {
    const server = fakeApi({ 'GET /api/homes': () => json(200, homesResponse([], ['household'])) });
    signIn();
    renderShell(<Page />, '/nytt-hjem');
    await vi.waitFor(() => expect(server.calls('GET', '/api/homes')).toHaveLength(1));
    await new Promise((resolve) => setTimeout(resolve, 20));
    expect(screen.queryByRole('navigation', { name: 'Hovedmeny' })).not.toBeInTheDocument();
  });

  it.each([
    [`/hjem/${OLAS_HOME.id}`, 'Oppgaver'],
    [`/hjem/${OLAS_HOME.id}/medlemmer`, 'Oppgaver'],
    [`/hjem/${OLAS_HOME.id}/oppgaver/x`, 'Oppgaver'],
    [`/hjem/${OLAS_HOME.id}/oppgaveoppsett`, 'Oppgaver'],
    ['/innstillinger', 'Innstillinger'],
    ['/nytt-hjem', null],
  ])('on %s marks %s as the current page, after main', async (path, current) => {
    fakeApi({ 'GET /api/homes': () => json(200, homesResponse()) });
    signIn();
    renderShell(<Page />, path);

    const nav = await screen.findByRole('navigation', { name: 'Hovedmeny' });
    const tasks = within(nav).getByRole('link', { name: 'Oppgaver' });
    const settings = within(nav).getByRole('link', { name: 'Innstillinger' });
    expect(tasks).toHaveAttribute('href', `/hjem/${OLAS_HOME.id}`);
    expect(settings).toHaveAttribute('href', '/innstillinger');
    const marked = [tasks, settings].filter((link) => link.getAttribute('aria-current') === 'page');
    expect(marked.map((link) => link.textContent)).toEqual(current ? [current] : []);
    // Keyboard order: the tab bar comes after the page content.
    expect(screen.getByRole('main').compareDocumentPosition(nav) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });
});

describe('Menu placement and icons', () => {
  const findMenu = () => screen.findByRole('navigation', { name: 'Hovedmeny' });
  const menus = () => screen.getAllByRole('navigation', { name: 'Hovedmeny' });
  const follows = (first: Node, second: Node) =>
    Boolean(first.compareDocumentPosition(second) & Node.DOCUMENT_POSITION_FOLLOWING);

  // A Portfolio, so that all three entries are there.
  function renderSignedIn(children: ReactNode = <Page />) {
    fakeApi({ 'GET /api/homes': () => json(200, homesResponse([OLAS_HOME], ['household'], null, true)) });
    signIn();
    return renderShell(children);
  }

  it('is after main and outside the banner below the desktop width', async () => {
    fakeViewport(false);
    renderSignedIn();

    const nav = await findMenu();
    expect(screen.getByRole('banner')).not.toContainElement(nav);
    expect(follows(screen.getByRole('main'), nav)).toBe(true);
  });

  it('is in the banner and before main from the desktop width', async () => {
    fakeViewport(true);
    renderSignedIn();

    const nav = await findMenu();
    expect(screen.getByRole('banner')).toContainElement(nav);
    expect(follows(nav, screen.getByRole('main'))).toBe(true);
  });

  it('moves when the width crosses the breakpoint, and there is still only one', async () => {
    const setDesktop = fakeViewport(false);
    renderSignedIn();
    await findMenu();

    setDesktop(true);
    expect(menus()).toHaveLength(1);
    expect(screen.getByRole('banner')).toContainElement(menus()[0]);

    setDesktop(false);
    expect(menus()).toHaveLength(1);
    expect(screen.getByRole('banner')).not.toContainElement(menus()[0]);
  });

  it('is reached by Tab after «Husly» and before the page content on desktop', async () => {
    fakeViewport(true);
    function PageWithButton() {
      useHomes();
      return <button type="button">I innholdet</button>;
    }
    renderSignedIn(<PageWithButton />);
    await findMenu();

    const order = [
      screen.getByRole('link', { name: 'Hopp til hovedinnhold' }),
      screen.getByRole('link', { name: 'Husly' }),
      screen.getByRole('link', { name: 'Hjem' }),
      screen.getByRole('link', { name: 'Oppgaver' }),
      screen.getByRole('link', { name: 'Portefølje' }),
      screen.getByRole('link', { name: 'Innstillinger' }),
      screen.getByRole('button', { name: 'I innholdet' }),
    ];
    for (const element of order) {
      await userEvent.tab();
      expect(element).toHaveFocus();
    }
  });

  it.each([false, true])('shows only the logo when signed out (desktop: %s)', (desktop) => {
    fakeViewport(desktop);
    fakeApi({});
    renderShell(<Page />, '/logg-inn');

    expect(screen.queryByRole('navigation', { name: 'Hovedmeny' })).not.toBeInTheDocument();
    expect(within(screen.getByRole('banner')).getAllByRole('link')).toHaveLength(1);
  });

  it.each([
    ['the Homes load', () => new Promise<Response>(() => {})],
    ['the Homes fail to load', () => json(500, { detail: 'x' })],
    ['there is no Home', () => json(200, homesResponse([], ['household']))],
  ])('shows only the logo on desktop while %s', async (_case, handler) => {
    fakeViewport(true);
    const server = fakeApi({ 'GET /api/homes': handler });
    signIn();
    renderShell(<Page />);
    await vi.waitFor(() => expect(server.calls('GET', '/api/homes')).toHaveLength(1));
    await new Promise((resolve) => setTimeout(resolve, 20));

    expect(screen.queryByRole('navigation', { name: 'Hovedmeny' })).not.toBeInTheDocument();
    expect(within(screen.getByRole('banner')).getAllByRole('link')).toHaveLength(1);
  });

  it.each([false, true])('gives each entry its own hidden icon and keeps the names (desktop: %s)', async (desktop) => {
    fakeViewport(desktop);
    renderSignedIn();
    const nav = await findMenu();

    const icons = ['Hjem', 'Oppgaver', 'Portefølje', 'Innstillinger'].map((name) => {
      const icon = within(nav).getByRole('link', { name }).querySelector('svg');
      expect(icon).toHaveAttribute('aria-hidden', 'true');
      return icon?.innerHTML;
    });
    expect(new Set(icons).size).toBe(4);

    const brand = screen.getByRole('link', { name: 'Husly' });
    expect(brand.querySelector('svg')).toHaveAttribute('aria-hidden', 'true');
  });
});
