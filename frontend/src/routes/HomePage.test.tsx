// Story 7.2 (FR-27): "/" is the home screen of the Home pickHome chooses. Story 1.3 (FR-3): a
// user without a Home is sent to Create Home. The onboarding card is covered in
// components/OnboardingGuide.test.tsx, and the leave notice in MembersPage.test.tsx.
import { focusManager } from '@tanstack/react-query';
import { act, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { App } from '../App';
import { HOME_MESSAGES, type Home } from '../api/homes';
import { lastHomeKey } from '../api/lastHome';
import { PUSH_MESSAGES } from '../api/push';
import { SUMMARY_MESSAGES } from '../api/summary';
import { TASK_MESSAGES, type Task } from '../api/tasks';
import {
  OLA,
  OLAS_HOME,
  OLAS_TASKS,
  OLAS_TENANCY,
  authResponse,
  completionPath,
  fakeApi,
  fakePush,
  homesResponse,
  json,
  resetApi,
  signedInWith,
  summaryFor,
  summaryPath,
  taskServer,
  tasksPath,
} from '../test-utils/fakeApi';

const RENTAL_1: Home = { ...OLAS_HOME, id: '00000000-0000-4000-8000-0000000000b1', name: 'Storgata 1', type: 'landlord', role: 'landlord', can_leave: false, can_broadcast: true };
const RENTAL_2: Home = { ...RENTAL_1, id: '00000000-0000-4000-8000-0000000000b2', name: 'Storgata 2' };
const [SLUKET, GULV, OVN] = OLAS_TASKS;
// In the fixtures «Rens sluket» is later, «Støvsug» overdue and «stekeovnen» due soon.
const PHOTO: Task = { ...GULV, requires_photo_evidence: true };

function renderAt(path: string) {
  window.history.pushState({}, '', path);
  return render(<App />);
}

const greeting = () => screen.findByRole('heading', { level: 1, name: 'Hei, Ola' });
const nextUp = () => screen.getByRole('region', { name: SUMMARY_MESSAGES.nextUp });
const shortcuts = () => screen.getByRole('navigation', { name: 'Snarveier' });
const links = (container: HTMLElement) =>
  within(container).getAllByRole('link').map((link) => [link.textContent, link.getAttribute('href')]);

afterEach(resetApi);

describe('"/" before the home screen', () => {
  it('sends a user to Create Home once the list has loaded empty, without a tab bar', async () => {
    fakeApi(signedInWith([], ['household', 'landlord']));
    renderAt('/');

    expect(await screen.findByRole('heading', { name: 'Opprett hjemmet ditt' })).toBeInTheDocument();
    expect(window.location.pathname).toBe('/nytt-hjem');
    expect(screen.queryByRole('navigation', { name: 'Hovedmeny' })).not.toBeInTheDocument();
  });

  it('waits while the list is loading and never redirects', async () => {
    const server = fakeApi({ ...signedInWith(), 'GET /api/homes': () => new Promise<Response>(() => {}) });
    renderAt('/');

    await waitFor(() => expect(server.calls('GET', '/api/homes')).toHaveLength(1));
    await new Promise((resolve) => setTimeout(resolve, 50));
    expect(screen.getByRole('status')).toHaveTextContent('Laster …');
    expect(window.location.pathname).toBe('/');
  });

  it('shows a failed load inline with a retry, without redirecting', async () => {
    let fail = true;
    fakeApi({
      ...signedInWith(),
      'GET /api/homes': () => (fail ? json(500, { detail: 'x' }) : json(200, homesResponse())),
    });
    renderAt('/');

    expect(await screen.findByRole('alert')).toHaveTextContent(HOME_MESSAGES.loadFailed);
    fail = false;
    await userEvent.click(screen.getByRole('button', { name: 'Prøv igjen' }));
    expect(await greeting()).toBeInTheDocument();
    expect(window.location.pathname).toBe('/');
  });
});

describe('Home screen, Household Member and Tenant', () => {
  it('has «Hjem» first in the menu, marked as the current page', async () => {
    fakeApi(signedInWith());
    renderAt('/');

    await greeting();
    const [first, second] = within(screen.getByRole('navigation', { name: 'Hovedmeny' })).getAllByRole('link');
    expect([first.textContent, first.getAttribute('href'), first.getAttribute('aria-current')]).toEqual(['Hjem', '/', 'page']);
    expect(second).not.toHaveAttribute('aria-current');
  });

  it('greets, names the Home, counts, and records nothing', async () => {
    fakeApi(signedInWith());
    renderAt('/');

    expect(await greeting()).toHaveFocus();
    expect(screen.getByText(OLAS_HOME.name)).toBeInTheDocument();
    const card = await screen.findByRole('region', { name: SUMMARY_MESSAGES.attention });
    expect(within(card).getAllByRole('listitem').map((li) => li.textContent)).toEqual([
      '1 forfalt',
      '1 snart',
      '3 gjort siste 7 dager',
    ]);
    expect(localStorage.getItem(lastHomeKey(OLA.id))).toBeNull();
  });

  it('shows the Home last used on this device, and links the others', async () => {
    const other = { ...OLAS_HOME, id: '00000000-0000-4000-8000-0000000000c1', name: 'Hytta' };
    localStorage.setItem(lastHomeKey(OLA.id), other.id);
    fakeApi(signedInWith([OLAS_HOME, other]));
    renderAt('/');

    await greeting();
    const others = screen.getByRole('region', { name: SUMMARY_MESSAGES.otherHomes });
    expect(links(others)).toEqual([[OLAS_HOME.name, `/hjem/${OLAS_HOME.id}`]]);
  });

  it('shows at most two urgent Tasks, never a later one, in the server order', async () => {
    const third: Task = { ...OVN, id: '00000000-0000-4000-8000-0000000000c9', name: 'Tredje' };
    fakeApi({ ...signedInWith(), [`GET ${tasksPath(OLAS_HOME)}`]: () => json(200, { tasks: [SLUKET, OVN, GULV, third] }) });
    renderAt('/');

    await greeting();
    const list = await within(nextUp()).findByRole('list');
    expect(within(list).getAllByRole('checkbox').map((box) => box.getAttribute('aria-label'))).toEqual([
      `Merk «${OVN.name}» som fullført`,
      `Merk «${GULV.name}» som fullført`,
    ]);
  });

  it('says so when nothing is urgent', async () => {
    const later = OLAS_TASKS.map((task) => ({ ...task, due_status: 'later' as const, days_until_due: 30 }));
    fakeApi({ ...signedInWith(), [`GET ${tasksPath(OLAS_HOME)}`]: () => json(200, { tasks: later }) });
    renderAt('/');

    expect(await screen.findByText(SUMMARY_MESSAGES.nothingUrgent)).toBeInTheDocument();
  });

  it('keeps a ticked Task in place as completed, and refetches the counts', async () => {
    const api = taskServer();
    const server = fakeApi({
      ...signedInWith(),
      [`GET ${tasksPath(OLAS_HOME)}`]: api.list,
      [`POST ${completionPath(OLAS_HOME, GULV)}`]: api.complete(GULV),
    });
    renderAt('/');

    await userEvent.click(await screen.findByRole('checkbox', { name: `Merk «${GULV.name}» som fullført` }));

    await waitFor(() => expect(server.calls('GET', summaryPath(OLAS_HOME))).toHaveLength(2));
    expect(within(nextUp()).getByRole('checkbox', { name: `«${GULV.name}» er fullført` })).toBeChecked();
    expect(within(nextUp()).getByText('Fullført i dag')).toBeInTheDocument();
  });

  it('keeps the same two cards in place after a tick, with a third urgent Task waiting', async () => {
    const third: Task = { ...OVN, id: '00000000-0000-4000-8000-0000000000c9', name: 'Tredje' };
    const api = taskServer([SLUKET, GULV, OVN, third]);
    const server = fakeApi({
      ...signedInWith(),
      [`GET ${tasksPath(OLAS_HOME)}`]: api.list,
      [`POST ${completionPath(OLAS_HOME, GULV)}`]: api.complete(GULV),
    });
    renderAt('/');

    await userEvent.click(await screen.findByRole('checkbox', { name: `Merk «${GULV.name}» som fullført` }));
    await waitFor(() => expect(server.calls('GET', summaryPath(OLAS_HOME))).toHaveLength(2));

    expect(within(nextUp()).getAllByRole('checkbox').map((box) => box.getAttribute('aria-label'))).toEqual([
      `«${GULV.name}» er fullført`,
      `Merk «${OVN.name}» som fullført`,
    ]);
  });

  it('shows placeholders while the counts and tasks load', async () => {
    const never = () => new Promise<Response>(() => {});
    fakeApi({ ...signedInWith(), [`GET ${summaryPath(OLAS_HOME)}`]: never, [`GET ${tasksPath(OLAS_HOME)}`]: never });
    renderAt('/');

    await greeting();
    expect(screen.getByTestId('summary-skeleton')).toBeInTheDocument();
    expect(screen.getByTestId('next-skeleton')).toBeInTheDocument();
  });

  it('shows a failed task load in «Neste opp» with a retry', async () => {
    let fail = true;
    fakeApi({ ...signedInWith(), [`GET ${tasksPath(OLAS_HOME)}`]: () => (fail ? json(500, {}) : json(200, { tasks: OLAS_TASKS })) });
    renderAt('/');

    expect(await screen.findByRole('alert')).toHaveTextContent(TASK_MESSAGES.loadFailed);
    fail = false;
    await userEvent.click(screen.getByRole('button', { name: 'Prøv igjen å hente oppgavene' }));
    expect(await screen.findByRole('checkbox', { name: `Merk «${GULV.name}» som fullført` })).toBeInTheDocument();
  });

  it('greets by the first word of the name', async () => {
    fakeApi({ ...signedInWith(), 'GET /api/auth/me': () => json(200, { ...OLA, name: 'Ola Nordmann' }), 'POST /api/auth/refresh': () => json(200, authResponse('a1', { ...OLA, name: 'Ola Nordmann' })) });
    renderAt('/');

    expect(await greeting()).toBeInTheDocument();
  });

  it('leaves a lost membership: no request loop, and the Homes answer routes away', async () => {
    let lost = false;
    const forbidden = () => {
      lost = true;
      return json(403, { detail: 'x' });
    };
    const server = fakeApi({
      ...signedInWith(),
      'GET /api/homes': async () => {
        if (!lost) return json(200, homesResponse());
        await new Promise((resolve) => setTimeout(resolve, 50));
        return json(200, homesResponse([], ['household', 'landlord']));
      },
      [`GET ${summaryPath(OLAS_HOME)}`]: forbidden,
      [`GET ${tasksPath(OLAS_HOME)}`]: forbidden,
    });
    renderAt('/');

    expect(await screen.findByRole('heading', { name: 'Opprett hjemmet ditt' })).toBeInTheDocument();
    expect(server.calls('GET', summaryPath(OLAS_HOME)).length).toBeLessThanOrEqual(2);
    expect(server.calls('GET', tasksPath(OLAS_HOME)).length).toBeLessThanOrEqual(2);
  });

  const refocus = () =>
    act(() => {
      focusManager.setFocused(false);
      focusManager.setFocused(true);
    });

  it('keeps the card order when a refetch re-sorts, and shows urgent Tasks again if both are removed', async () => {
    const api = taskServer();
    let list: Task[] | null = null;
    fakeApi({
      ...signedInWith(),
      [`GET ${tasksPath(OLAS_HOME)}`]: (request) => (list ? json(200, { tasks: list }) : api.list(request)),
      [`POST ${completionPath(OLAS_HOME, GULV)}`]: api.complete(GULV),
    });
    renderAt('/');
    await userEvent.click(await screen.findByRole('checkbox', { name: `Merk «${GULV.name}» som fullført` }));
    const labels = () => within(nextUp()).getAllByRole('checkbox').map((box) => box.getAttribute('aria-label'));
    await within(nextUp()).findByText('Fullført i dag');
    const before = labels();

    list = [OVN, { ...GULV, due_status: 'later', days_until_due: 14 }];
    refocus();
    await new Promise((resolve) => setTimeout(resolve, 30));
    expect(labels().map((label) => label?.includes(GULV.name))).toEqual(before.map((label) => label?.includes(GULV.name)));

    const other: Task = { ...OVN, id: '00000000-0000-4000-8000-0000000000c9', name: 'Tredje' };
    list = [other];
    refocus();
    expect(await within(nextUp()).findByRole('checkbox', { name: 'Merk «Tredje» som fullført' })).toBeInTheDocument();
    focusManager.setFocused(undefined);
  });

  it('refetches the counts after a refused tick', async () => {
    const api = taskServer();
    const server = fakeApi({
      ...signedInWith(),
      [`GET ${tasksPath(OLAS_HOME)}`]: api.list,
      [`POST ${completionPath(OLAS_HOME, GULV)}`]: api.complete(GULV, [404]),
    });
    renderAt('/');
    await screen.findByRole('region', { name: SUMMARY_MESSAGES.attention });
    await userEvent.click(await screen.findByRole('checkbox', { name: `Merk «${GULV.name}» som fullført` }));

    await waitFor(() => expect(server.calls('GET', summaryPath(OLAS_HOME))).toHaveLength(2));
  });

  it('does not keep counts from a first load that a tick overtook', async () => {
    const api = taskServer();
    let release = () => {};
    const gate = new Promise<void>((resolve) => (release = resolve));
    let calls = 0;
    fakeApi({
      ...signedInWith(),
      [`GET ${summaryPath(OLAS_HOME)}`]: async () => {
        calls += 1;
        if (calls > 1) return json(200, summaryFor({ overdue_count: 0 }));
        await gate;
        return json(200, summaryFor({ overdue_count: 9 }));
      },
      [`GET ${tasksPath(OLAS_HOME)}`]: api.list,
      [`POST ${completionPath(OLAS_HOME, GULV)}`]: api.complete(GULV),
    });
    renderAt('/');
    await userEvent.click(await screen.findByRole('checkbox', { name: `Merk «${GULV.name}» som fullført` }));
    await within(nextUp()).findByText('Fullført i dag');
    release();

    const card = await screen.findByRole('region', { name: SUMMARY_MESSAGES.attention });
    await new Promise((resolve) => setTimeout(resolve, 30));
    expect(within(card).getAllByRole('listitem')[0]).toHaveTextContent('0 forfalt');
  });

  it('restarts a Homes fetch that began before access was lost', async () => {
    let lost = false;
    let homesAfterLoss = 0;
    const forbidden = () => json(403, { detail: 'x' });
    fakeApi({
      ...signedInWith(),
      'GET /api/homes': async () => {
        if (!lost) return json(200, homesResponse());
        homesAfterLoss += 1;
        if (homesAfterLoss > 1) return json(200, homesResponse([], ['household', 'landlord']));
        // The first one was answered by the server before the access was gone, and arrives late.
        await new Promise((resolve) => setTimeout(resolve, 60));
        return json(200, homesResponse());
      },
      [`GET ${summaryPath(OLAS_HOME)}`]: () => (lost ? forbidden() : json(200, summaryFor())),
      [`GET ${tasksPath(OLAS_HOME)}`]: () => (lost ? forbidden() : json(200, { tasks: OLAS_TASKS })),
    });
    renderAt('/');
    await screen.findByRole('region', { name: SUMMARY_MESSAGES.attention });

    lost = true;
    refocus();

    expect(await screen.findByRole('heading', { name: 'Opprett hjemmet ditt' })).toBeInTheDocument();
    focusManager.setFocused(undefined);
  });

  it('gives a Tenant a photo link instead of a checkbox on a photo Task', async () => {
    fakeApi({ ...signedInWith([OLAS_TENANCY]), [`GET ${tasksPath(OLAS_TENANCY)}`]: () => json(200, { tasks: [PHOTO] }) });
    renderAt('/');

    await greeting();
    expect(await within(nextUp()).findByRole('link', { name: 'Last opp bilde' })).toBeInTheDocument();
    expect(within(nextUp()).queryByRole('checkbox')).toBeNull();
  });

  it('shows «Ny oppgave» by can_adjust_tasks', async () => {
    fakeApi(signedInWith());
    renderAt('/');

    await greeting();
    await waitFor(() =>
      expect(links(shortcuts())).toEqual([
        ['Oppgaver3 oppgaver', `/hjem/${OLAS_HOME.id}`],
        ['Medlemmer2 i hjemmet', `/hjem/${OLAS_HOME.id}/medlemmer`],
        ['Ny oppgave', `/hjem/${OLAS_HOME.id}/legg-til-oppgave`],
        ['Innstillinger', '/innstillinger'],
      ]),
    );
  });

  it('gives a Tenant «Velkomstguide» instead', async () => {
    fakeApi(signedInWith([OLAS_TENANCY]));
    renderAt('/');

    await greeting();
    expect(within(shortcuts()).getByRole('link', { name: 'Velkomstguide' })).toHaveAttribute(
      'href',
      `/hjem/${OLAS_TENANCY.id}/velkommen`,
    );
    expect(within(shortcuts()).queryByRole('link', { name: 'Ny oppgave' })).toBeNull();
  });

  it('offers setup for a Home without Tasks, with no card or list', async () => {
    const empty = { ...OLAS_HOME, has_tasks: false };
    fakeApi(signedInWith([empty]));
    renderAt('/');

    await greeting();
    expect(screen.getByRole('link', { name: SUMMARY_MESSAGES.setUp })).toHaveAttribute('href', `/hjem/${empty.id}/oppgaveoppsett`);
    expect(screen.queryByRole('region', { name: SUMMARY_MESSAGES.nextUp })).toBeNull();
    expect(within(shortcuts()).queryByRole('link', { name: 'Ny oppgave' })).toBeNull();
  });

  it('tells a Tenant of a Home without Tasks to wait', async () => {
    const empty = { ...OLAS_TENANCY, has_tasks: false, can_view_guide: false };
    fakeApi(signedInWith([empty]));
    renderAt('/');

    expect(await screen.findByText(TASK_MESSAGES.tenantWaiting)).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: SUMMARY_MESSAGES.setUp })).toBeNull();
  });

  it('shows a failed summary with a retry, and keeps the shortcuts', async () => {
    let fail = true;
    fakeApi({ ...signedInWith(), [`GET ${summaryPath(OLAS_HOME)}`]: () => (fail ? json(500, {}) : json(200, summaryFor())) });
    renderAt('/');

    expect(await screen.findByRole('alert')).toHaveTextContent(SUMMARY_MESSAGES.loadFailed);
    expect(within(shortcuts()).getByRole('link', { name: 'Oppgaver' })).toBeInTheDocument();
    fail = false;
    await userEvent.click(screen.getByRole('button', { name: 'Prøv igjen å hente tallene' }));
    expect(await screen.findByRole('region', { name: SUMMARY_MESSAGES.attention })).toBeInTheDocument();
  });
});

describe('Home screen, Landlord', () => {
  const rentals = () =>
    fakeApi({
      ...signedInWith([RENTAL_2, RENTAL_1, OLAS_HOME], ['landlord']),
      'GET /api/homes': () => json(200, { ...homesResponse([RENTAL_2, RENTAL_1, OLAS_HOME], ['landlord']), has_portfolio: true }),
      [`GET ${summaryPath(RENTAL_1)}`]: () => json(200, summaryFor({ status: 'behind', tenant_count: 2 })),
    });

  it('lists the Landlord Homes with status and Tenants, and the other Homes apart', async () => {
    localStorage.setItem(lastHomeKey(OLA.id), RENTAL_1.id);
    rentals();
    renderAt('/');

    await greeting();
    const list = screen.getByRole('region', { name: SUMMARY_MESSAGES.landlordHomes });
    await waitFor(() =>
      expect(links(list)).toEqual([
        ['Storgata 21 leietakerAlt i orden', `/hjem/${RENTAL_2.id}`],
        ['Storgata 12 leietakereForsinket', `/hjem/${RENTAL_1.id}`],
      ]),
    );
    expect(links(screen.getByRole('region', { name: SUMMARY_MESSAGES.otherHomes }))).toEqual([
      [OLAS_HOME.name, `/hjem/${OLAS_HOME.id}`],
    ]);
  });

  it('names the Home its shortcuts apply to, and shows them by the server flags', async () => {
    localStorage.setItem(lastHomeKey(OLA.id), RENTAL_1.id);
    rentals();
    renderAt('/');

    await greeting();
    const nav = screen.getByRole('navigation', { name: SUMMARY_MESSAGES.shortcutsFor(RENTAL_1.name) });
    expect(links(nav)).toEqual([
      ['Send melding', `/hjem/${RENTAL_1.id}/utleier#melding`],
      ['Medlemmer', `/hjem/${RENTAL_1.id}/medlemmer`],
      ['Administrer', `/hjem/${RENTAL_1.id}/utleier`],
      ['Portefølje', '/portefolje'],
    ]);
  });

  it('has no «Portefølje», melding or administration without the flags', async () => {
    fakeApi(signedInWith([{ ...RENTAL_1, can_broadcast: false }], ['landlord']));
    renderAt('/');

    await greeting();
    const nav = screen.getByRole('navigation', { name: SUMMARY_MESSAGES.shortcutsFor(RENTAL_1.name) });
    expect(links(nav)).toEqual([['Medlemmer', `/hjem/${RENTAL_1.id}/medlemmer`]]);
  });

  it('says it is loading, then offers a retry for a failed Home', async () => {
    let fail = true;
    fakeApi({
      ...signedInWith([RENTAL_1], ['landlord']),
      [`GET ${summaryPath(RENTAL_1)}`]: () => (fail ? json(500, {}) : json(200, summaryFor())),
    });
    renderAt('/');

    expect(await screen.findByRole('alert')).toHaveTextContent(SUMMARY_MESSAGES.loadFailed);
    expect(screen.queryByText(SUMMARY_MESSAGES.loading)).toBeNull();
    fail = false;
    await userEvent.click(screen.getByRole('button', { name: 'Prøv igjen å hente tallene' }));
    expect(await screen.findByText('1 leietaker')).toBeInTheDocument();
  });

  it('offers setup, naming the Home, when the chosen Home has no Tasks', async () => {
    const empty = { ...RENTAL_1, has_tasks: false };
    fakeApi({ ...signedInWith([empty], ['landlord']), [`GET ${summaryPath(empty)}`]: () => new Promise<Response>(() => {}) });
    renderAt('/');

    expect(await screen.findByRole('link', { name: 'Sett opp oppgaver for Storgata 1' })).toBeInTheDocument();
    expect(screen.getByText(SUMMARY_MESSAGES.loading)).toBeInTheDocument();
  });

  it('shows the push note to a Landlord with an urgent Task', async () => {
    fakePush({ permission: 'denied' });
    fakeApi(signedInWith([RENTAL_1], ['landlord']));
    renderAt('/');

    expect(await screen.findByText(PUSH_MESSAGES.deniedNote)).toBeInTheDocument();
  });

  it('puts focus on the message form from «Send melding»', async () => {
    fakeApi(signedInWith([RENTAL_1], ['landlord']));
    renderAt('/');

    await userEvent.click(await screen.findByRole('link', { name: 'Send melding' }));
    expect(await screen.findByRole('heading', { level: 2, name: 'Send melding til leietakerne' })).toHaveFocus();
  });
});

describe('Home screen, blocked push note (Story 3.1, moved here in 7.2)', () => {
  const NOTE = PUSH_MESSAGES.deniedNote;
  const loaded = () => screen.findByRole('checkbox', { name: `Merk «${GULV.name}» som fullført` });

  it('shows one inline note, not a modal, when push is denied and a Task is urgent', async () => {
    fakePush({ permission: 'denied' });
    fakeApi(signedInWith());
    renderAt('/');

    expect(await screen.findByText(NOTE)).toBeInTheDocument();
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(screen.getAllByText(NOTE)).toHaveLength(1);
  });

  it.each(['granted', 'default'] as const)('shows no note when permission is %s', async (permission) => {
    fakePush({ permission });
    fakeApi(signedInWith());
    renderAt('/');

    await loaded();
    expect(screen.queryByText(NOTE)).toBeNull();
  });

  it('shows no note when nothing is urgent, even when push is denied', async () => {
    fakePush({ permission: 'denied' });
    const later = OLAS_TASKS.map((task) => ({ ...task, due_status: 'later' as const, days_until_due: 30 }));
    fakeApi({ ...signedInWith(), [`GET ${tasksPath(OLAS_HOME)}`]: () => json(200, { tasks: later }) });
    renderAt('/');

    await screen.findByText(SUMMARY_MESSAGES.nothingUrgent);
    expect(screen.queryByText(NOTE)).toBeNull();
  });

  it('shows no note where the browser cannot push at all', async () => {
    fakeApi(signedInWith());
    renderAt('/');

    await loaded();
    expect(screen.queryByText(NOTE)).toBeNull();
  });

  it('stays closed after «Lukk», also on the next visit', async () => {
    fakePush({ permission: 'denied' });
    fakeApi(signedInWith());
    const first = renderAt('/');

    await userEvent.click(await screen.findByRole('button', { name: PUSH_MESSAGES.dismissNote }));
    expect(screen.queryByText(NOTE)).toBeNull();

    first.unmount();
    renderAt('/');
    await loaded();
    expect(screen.queryByText(NOTE)).toBeNull();
  });

  it('is no longer on the Task Overview', async () => {
    fakePush({ permission: 'denied' });
    fakeApi(signedInWith());
    renderAt(`/hjem/${OLAS_HOME.id}`);

    await loaded();
    expect(screen.queryByText(NOTE)).toBeNull();
  });
});
