// Story 7.1 (FR-26): the signed-out pages say what Husly is, beside the unchanged forms.
// Sign-in itself, its errors and the redirects are covered in App.test.tsx (Story 1.2).
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { App } from '../App';
import { OLA, authResponse, fakeApi, homesResponse, json, resetApi } from '../test-utils/fakeApi';

const signedOut = { 'POST /api/auth/refresh': () => json(401, { detail: 'Økten er utløpt.' }) };
const POINTS = ['Må og bør', 'Sammen eller i leie', 'Påminnelser og KI-hjelp'];
const TOKEN = 'a'.repeat(43);

function renderAt(path: string) {
  window.history.pushState({}, '', path);
  return render(<App />);
}

afterEach(resetApi);

describe('Welcome page (Story 7.1)', () => {
  it('introduces Husly with three points above the sign-in form', async () => {
    fakeApi(signedOut);
    renderAt('/logg-inn');

    const title = await screen.findByRole('heading', { level: 1, name: 'Velkommen til Husly' });
    const form = screen.getByRole('heading', { level: 2, name: 'Logg inn' });
    expect(title.compareDocumentPosition(form) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(screen.getByText('Hold orden på oppgavene hjemme som ellers blir glemt.')).toBeInTheDocument();
    for (const point of POINTS) expect(screen.getByText(point)).toBeInTheDocument();
    expect(screen.getByText('Se hva som haster, og når det sist ble gjort.')).toBeInTheDocument();
    expect(screen.getByText('Del på jobben, eller følg opp leietakere.')).toBeInTheDocument();
    expect(screen.getByText('Få varsel i tide og svar på hvordan.')).toBeInTheDocument();
    expect(screen.getByRole('list')).toHaveAttribute('role', 'list');
  });

  it('keeps the Tab order: skip link, header, e-mail, password, button, register', async () => {
    fakeApi(signedOut);
    renderAt('/logg-inn');
    await screen.findByLabelText('E-post');

    const expected = [
      screen.getByRole('link', { name: 'Hopp til hovedinnhold' }),
      screen.getByRole('link', { name: 'Husly' }),
      screen.getByLabelText('E-post'),
      screen.getByLabelText('Passord'),
      screen.getByRole('button', { name: 'Logg inn' }),
      screen.getByRole('link', { name: 'Opprett konto' }),
    ];
    for (const element of expected) {
      await userEvent.tab();
      expect(element).toHaveFocus();
    }
  });

  it('keeps the invite token on «Opprett konto»', async () => {
    fakeApi(signedOut);
    renderAt(`/logg-inn?invitasjon=${TOKEN}`);

    expect(await screen.findByRole('link', { name: 'Opprett konto' })).toHaveAttribute(
      'href',
      `/registrer?invitasjon=${TOKEN}`,
    );
  });

  it('gives registration the short introduction, without the points or a second h1', async () => {
    fakeApi(signedOut);
    renderAt('/registrer');

    expect(await screen.findByRole('heading', { level: 1, name: 'Opprett konto' })).toBeInTheDocument();
    expect(screen.getByText('Velkommen til Husly')).toBeInTheDocument();
    expect(screen.getByText('Hold orden på oppgavene hjemme som ellers blir glemt.')).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'Velkommen til Husly' })).not.toBeInTheDocument();
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
    for (const point of POINTS) expect(screen.queryByText(point)).not.toBeInTheDocument();
  });

  it('does not show the welcome page to a signed-in user', async () => {
    fakeApi({
      'POST /api/auth/refresh': () => json(200, authResponse('a1')),
      'GET /api/auth/me': () => json(200, OLA),
      'GET /api/homes': () => json(200, homesResponse()),
    });
    renderAt('/logg-inn');

    await vi.waitFor(() => expect(window.location.pathname).toMatch(/^\/hjem\//));
    expect(screen.queryByText('Velkommen til Husly')).not.toBeInTheDocument();
  });
});
