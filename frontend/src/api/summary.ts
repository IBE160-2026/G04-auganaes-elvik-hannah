// Story 7.2 (FR-27): the counts on a Home's home screen. The server counts (domain/home_summary);
// this file only fetches them and holds the words.
import { api } from './client';
import { ApiError } from './errors';
import type { components } from './schema';

export type HomeSummary = components['schemas']['HomeSummaryOut'];

export const SUMMARY_MESSAGES = {
  loadFailed: 'Vi fikk ikke hentet tallene.',
  greeting: (name: string) => `Hei, ${name}`,
  attention: 'Trenger oppmerksomhet',
  overdue: 'forfalt',
  dueSoon: 'snart',
  done: 'gjort siste 7 dager',
  nextUp: 'Neste opp',
  nothingUrgent: 'Ingen haster akkurat nå',
  otherHomes: 'Dine andre hjem',
  landlordHomes: 'Utleiehjemmene dine',
  shortcutsFor: (home: string) => `Snarveier for ${home}`,
  setUp: 'Sett opp oppgaver',
  setUpFor: (home: string) => `Sett opp oppgaver for ${home}`,
  loading: 'Henter …',
} as const;

/** The first word of the display name, for the greeting. */
export const firstName = (name: string) => name.trim().split(/\s+/)[0] ?? '';

export const taskCountText = (count: number) => (count === 1 ? '1 oppgave' : `${count} oppgaver`);
export const memberCountText = (count: number) => `${count} i hjemmet`;
export const tenantCountText = (count: number) => (count === 1 ? '1 leietaker' : `${count} leietakere`);

export async function fetchSummary(homeId: string): Promise<HomeSummary> {
  const { data, response } = await api.GET('/api/homes/{home_id}/summary', {
    params: { path: { home_id: homeId } },
  });
  if (!data) throw new ApiError(response.status, SUMMARY_MESSAGES.loadFailed);
  return data;
}
