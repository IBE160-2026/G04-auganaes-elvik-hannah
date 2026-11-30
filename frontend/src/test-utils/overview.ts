// Story 7.3: the Task Overview's heading is «Oppgaver», so a test tells which Home is shown by
// the line under it.
import { screen, waitFor } from '@testing-library/react';

/** The Task Overview of the Home with this name; returns its heading. */
export async function findOverview(homeName: string): Promise<HTMLElement> {
  return waitFor(() => {
    const title = screen.getByRole('heading', { level: 1, name: 'Oppgaver' });
    expect(title.nextElementSibling?.textContent?.startsWith(`${homeName} · `)).toBe(true);
    return title;
  });
}
