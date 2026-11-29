// Story 1.2 test helper: stubs globalThis.fetch with handlers per "METHOD /path".
// Story 1.8: Homes carry can_leave and Members can_remove, as the server sends them.
// Story 2.1: Homes carry can_set_up_tasks and has_tasks; every Home's tasks list and the
// catalog answer by default.
// Story 2.2: tasks carry due_status and days_until_due; OLAS_TASKS has one of each due state.
// Story 2.3: Homes carry can_adjust_tasks; OLAS_TENANCY is a Tenant's Home; adjustHandler
// answers PATCH /api/homes/<id>/tasks/<taskId>.
// Story 2.4: tasks carry instance_id and completion; completeHandler answers the completion POST.
// Story 5.1: answerHandler answers the «?» POST (answer, error, limit, failure).
// Story 3.1: fakePush stubs the browser's push APIs; pushServer answers /api/push.
// Story 3.4: Homes carry can_broadcast (only a Landlord's is true).
// Story 3.5: and notification_cadence_days with can_set_cadence.
// Story 4.2: the Tenant's photo upload is answered per test (POST …/instances/<id>/photo-evidence).
// Story 5.3: Homes carry can_view_guide; guideHandler answers the onboarding guide.
// Story 4.1: Homes carry can_require_photo_evidence; tasks carry requires_ and may_require_photo_evidence.
// Story 2.6: taskServer also answers add (POST …/tasks) and archive (DELETE …/tasks/<id>).
import type { Home, HomeType, Member } from '../api/homes';
import type { Guide } from '../api/onboarding';
import type { HomeSummary } from '../api/summary';
import { setSession } from '../api/session';
import type { Completion, NewTask, Task, TaskTypes } from '../api/tasks';

export type Handler = (request: Request) => Response | Promise<Response>;

export function json(status: number, body?: unknown): Response {
  return new Response(body === undefined ? null : JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

export const OLA = { id: '00000000-0000-4000-8000-000000000001', email: 'ola@example.com', name: 'Ola' };

export function authResponse(accessToken: string, user = OLA) {
  return { access_token: accessToken, token_type: 'bearer', user };
}

/** Installs the handlers; unknown routes answer 404. Returns the list of requests made. */
export function fakeApi(handlers: Record<string, Handler>) {
  const requests: Request[] = [];
  vi.stubGlobal(
    'fetch',
    vi.fn(async (input: Request) => {
      const request = input.clone();
      requests.push(request);
      const handler = handlers[`${input.method} ${new URL(input.url).pathname}`];
      return handler ? handler(input) : json(404, { detail: 'Not Found' });
    }),
  );
  const calls = (method: string, path: string) =>
    requests.filter((r) => r.method === method && new URL(r.url).pathname === path);
  return { requests, calls };
}

export function resetApi() {
  vi.unstubAllGlobals();
  delete (navigator as { serviceWorker?: unknown }).serviceWorker;
  setSession(null);
}

export const PUSH_ENDPOINT = 'https://push.example/device-1';

const PUSH_PUBLIC_KEY = 'BENY7bYG7NNnXpiNfxTonfWM7tgRr5PnqDjwEUBAvyd4_bOFdz1wxFF4Cfkuq9sf787Iug-qKOA8kYxkoNV6ow0';

/** The bytes of the key the fake server hands out, as a browser reports them on a subscription. */
function publicKeyBytes(): ArrayBuffer {
  const padded = PUSH_PUBLIC_KEY.replace(/-/g, '+').replace(/_/g, '/').padEnd(88, '=');
  return Uint8Array.from(atob(padded), (c) => c.charCodeAt(0)).buffer;
}

type FakePushOptions = {
  permission?: NotificationPermission;
  /** The permission a tap on «Slå på varsler» ends with. */
  answer?: NotificationPermission;
  /** False: no active service worker, as on the dev server. */
  worker?: boolean;
  /** True: the browser already holds a subscription. */
  subscribed?: boolean;
  /** True: pushManager.subscribe rejects. */
  subscribeFails?: boolean;
  /** True: the existing subscription was made with another application server key. */
  staleKey?: boolean;
  /** False: the subscription reports no key at all, as older browsers do. */
  reportsKey?: boolean;
};

/** Story 3.1: Notification, PushManager and navigator.serviceWorker, which jsdom lacks. */
export function fakePush({
  permission = 'default',
  answer = 'granted',
  worker = true,
  subscribed = false,
  subscribeFails = false,
  staleKey = false,
  reportsKey = true,
}: FakePushOptions = {}) {
  const unsubscribe = vi.fn(async () => {
    current = null;
    return true;
  });
  const subscription = {
    endpoint: PUSH_ENDPOINT,
    toJSON: () => ({ endpoint: PUSH_ENDPOINT, keys: { p256dh: 'k1', auth: 'a1' } }),
    unsubscribe,
    // A real subscription reports the key it was made with.
    options: reportsKey
      ? { applicationServerKey: staleKey ? new Uint8Array([1, 2, 3]).buffer : publicKeyBytes() }
      : undefined,
  };
  let current: typeof subscription | null = subscribed ? subscription : null;
  const subscribe = vi.fn(async () => {
    if (subscribeFails) throw new DOMException('denied', 'NotAllowedError');
    current = { ...subscription, options: { applicationServerKey: publicKeyBytes() } };
    return current;
  });
  const state = { permission };
  const requestPermission = vi.fn(async () => {
    state.permission = answer;
    return answer;
  });
  vi.stubGlobal('Notification', {
    requestPermission,
    get permission() {
      return state.permission;
    },
  });
  vi.stubGlobal('PushManager', class {});
  Object.defineProperty(navigator, 'serviceWorker', {
    configurable: true,
    value: {
      getRegistration: async () =>
        worker ? { active: {}, pushManager: { getSubscription: async () => current, subscribe } } : undefined,
    },
  });
  return { requestPermission, subscribe, unsubscribe };
}

/** Story 3.1: the push routes. Records PUT bodies; `config` answers GET /api/push/config. */
export function pushServer(puts: unknown[] = [], status: 204 | 500 = 204) {
  return {
    'GET /api/push/config': () => json(200, { public_key: PUSH_PUBLIC_KEY, mock: true }),
    'PUT /api/push/subscriptions': async (request: Request) => {
      puts.push(await request.json());
      return status === 204 ? new Response(null, { status: 204 }) : json(500, { detail: 'Internal Server Error' });
    },
    'POST /api/push/subscriptions/remove': () => new Response(null, { status: 204 }),
    'POST /api/auth/logout': () => new Response(null, { status: 204 }),
  } satisfies Record<string, Handler>;
}

// Story 1.3: Homes as GET /api/homes returns them.
export const OLAS_HOME: Home = {
  id: '00000000-0000-4000-8000-0000000000a1',
  name: 'Kollektivet',
  type: 'household',
  role: 'household_member',
  created_at: '2026-11-07T12:00:00Z',
  can_invite: true,
  can_leave: true,
  can_set_up_tasks: true,
  has_tasks: true,
  can_adjust_tasks: true,
  can_broadcast: false,
  notification_cadence_days: 1,
  can_set_cadence: false,
  can_require_photo_evidence: false,
  can_view_guide: false,
};

// Story 2.3: a Tenant's Home, set up by the Landlord; Ola may read but not adjust its Tasks.
export const OLAS_TENANCY: Home = {
  ...OLAS_HOME,
  id: '00000000-0000-4000-8000-0000000000b1',
  name: 'Storgata 12',
  type: 'landlord',
  role: 'tenant',
  can_invite: false,
  can_set_up_tasks: false,
  can_adjust_tasks: false,
  can_view_guide: true,
};

// Story 1.9: lived_in_home_id is the Home where the user is Household Member or Tenant, if any.
export function homesResponse(
  homes: readonly Home[] = [OLAS_HOME],
  allowed_types: HomeType[] = [],
  lived_in_home_id: string | null = null,
  has_portfolio = false,
) {
  return { homes, allowed_types, lived_in_home_id, has_portfolio };
}

// Story 1.5: Ola's own row, as GET /api/homes/<id>/members returns it.
export function olaAs(role: Member['role']): Member {
  return { user_id: OLA.id, name: OLA.name, role, is_you: true, can_remove: false };
}

export const membersPath = (home: Pick<Home, 'id'>) => `/api/homes/${home.id}/members`;

// Story 5.3: the onboarding guide as GET /api/homes/<id>/onboarding-guide returns it, and its
// dismissal. `guideServer` keeps the dismissed flag, so a reload after «Skjul» stays hidden.
export const guidePath = (home: Pick<Home, 'id'>) => `/api/homes/${home.id}/onboarding-guide`;

export const GUIDE_DISCLAIMER = 'KI kan ta feil. Vær forsiktig, særlig med kjemikalier og rengjøringsmidler.';

export function guideFor(home: Pick<Home, 'name'>, changes: Partial<Guide> = {}): Guide {
  return {
    home_name: home.name,
    intro: 'Her ser du hjemmets oppgaver samlet.',
    source: 'ai',
    must_tasks: [
      { name: 'Rens sluket', frequency_days: 30 },
      { name: 'Vask badet grundig', frequency_days: 14 },
    ],
    dismissed: false,
    disclaimer: GUIDE_DISCLAIMER,
    demo: false,
    ...changes,
  };
}

/** GET answers the guide; POST …/dismiss marks it dismissed (or fails with `dismissStatus`). */
export function guideServer(home: Pick<Home, 'id' | 'name'>, first: Partial<Guide> = {}, dismissStatus = 204) {
  let guide = guideFor(home, first);
  return {
    [`GET ${guidePath(home)}`]: () => json(200, guide),
    [`POST ${guidePath(home)}/dismiss`]: () => {
      if (dismissStatus !== 204) return json(dismissStatus, { detail: 'Feil.' });
      guide = { ...guide, dismissed: true };
      return new Response(null, { status: 204 });
    },
  } satisfies Record<string, Handler>;
}

// Story 2.1: tasks as GET /api/homes/<id>/tasks returns them, and the catalog.
export const tasksPath = (home: Pick<Home, 'id'>) => `/api/homes/${home.id}/tasks`;
export const setupPath = (home: Pick<Home, 'id'>) => `/api/homes/${home.id}/tasks/setup`;

// Story 7.2: the counts on the home screen.
export const summaryPath = (home: Pick<Home, 'id'>) => `/api/homes/${home.id}/summary`;
export function summaryFor(changes: Partial<HomeSummary> = {}): HomeSummary {
  return {
    overdue_count: 1,
    due_soon_count: 1,
    done_last_7_days: 3,
    task_count: 3,
    member_count: 2,
    tenant_count: 1,
    status: 'on_track',
    ...changes,
  };
}
export const OLAS_TASKS: Task[] = [
  {
    id: '00000000-0000-4000-8000-0000000000c1',
    instance_id: '00000000-0000-4000-8000-0000000000f1',
    task_type: 'rens-sluket',
    name: 'Rens sluket',
    classification: 'must',
    frequency_days: 30,
    due_on: '2026-12-09',
    due_status: 'later',
    days_until_due: 29,
    completion: null,
    last_completion: null,
    requires_photo_evidence: false,
    may_require_photo_evidence: true,
  },
  {
    id: '00000000-0000-4000-8000-0000000000c2',
    instance_id: '00000000-0000-4000-8000-0000000000f2',
    task_type: 'gulv',
    name: 'Støvsug og vask gulvene',
    classification: 'should',
    frequency_days: 14,
    due_on: '2026-11-08',
    due_status: 'overdue',
    days_until_due: -2,
    completion: null,
    last_completion: null,
    requires_photo_evidence: false,
    may_require_photo_evidence: false,
  },
  {
    id: '00000000-0000-4000-8000-0000000000c3',
    instance_id: '00000000-0000-4000-8000-0000000000f3',
    task_type: 'stekeovn',
    name: 'Vask stekeovnen',
    classification: 'should',
    frequency_days: 90,
    due_on: '2026-11-11',
    due_status: 'due_soon',
    days_until_due: 1,
    completion: null,
    last_completion: null,
    requires_photo_evidence: false,
    may_require_photo_evidence: false,
  },
];

export const taskPath = (home: Pick<Home, 'id'>, task: Pick<Task, 'id'>) => `${tasksPath(home)}/${task.id}`;

/**
 * Story 2.3: a PATCH handler. 200 answers the Task with the sent fields applied (and records the
 * body in `bodies`); 403, 404 and 500 answer as the server would.
 */
export function adjustHandler(
  task: Task,
  status: 200 | 403 | 404 | 500 = 200,
  bodies: unknown[] = [],
): Handler {
  return async (request) => {
    const body = (await request.json()) as Partial<Task>;
    bodies.push(body);
    if (status === 403) return json(403, { detail: 'Du har ikke tilgang til dette hjemmet.' });
    if (status === 404) return json(404, { detail: 'Fant ikke oppgaven.' });
    if (status === 500) return json(500, { detail: 'Internal Server Error' });
    return json(200, { ...task, ...body });
  };
}

// Story 5.1: the «?» POST for a Task.
export const answerPath = (home: Pick<Home, 'id'>, task: Pick<Task, 'id'>) => `${taskPath(home, task)}/answer`;

export const DISCLAIMER = 'KI kan ta feil. Vær forsiktig, særlig med kjemikalier og rengjøringsmidler.';

type AnswerOutcome = 'ok' | 'demo' | 'low_confidence' | 'error' | 'limit' | 'network' | 'slow' | 403 | 404 | 500;

/**
 * Story 5.1: answers the «?» POST as the server would, and records each body in `bodies`.
 * `outcomes` are used in order, the last one repeating, so a retry can succeed after a failure.
 * 'slow' never answers.
 */
export function answerHandler(outcomes: AnswerOutcome[] = ['ok'], bodies: unknown[] = []): Handler {
  let calls = 0;
  return async (request) => {
    bodies.push(await request.json());
    const outcome = outcomes[Math.min(calls, outcomes.length - 1)];
    calls += 1;
    if (outcome === 'network') throw new TypeError('Failed to fetch');
    if (outcome === 'slow') return new Promise<Response>(() => {});
    if (outcome === 403) return json(403, { detail: 'Du har ikke tilgang til dette hjemmet.' });
    if (outcome === 404) return json(404, { detail: 'Fant ikke oppgaven.' });
    if (outcome === 500) return json(500, { detail: 'Internal Server Error' });
    if (outcome === 'limit') {
      return json(429, { detail: 'Du har brukt de 20 KI-spørsmålene dine i dag.', resets_at: '2026-11-11T00:00:00Z' });
    }
    const status = outcome === 'demo' ? 'ok' : outcome;
    return json(200, {
      status,
      answer: status === 'error' ? 'Vi fikk ikke svar fra KI-tjenesten akkurat nå.' : 'Rens rista med hansker.',
      disclaimer: DISCLAIMER,
      demo: outcome === 'demo',
    });
  };
}

// Story 2.4: the completion POST for a Task's open instance.
export const completionPath = (home: Pick<Home, 'id'>, task: Pick<Task, 'id' | 'instance_id'>) =>
  `${taskPath(home, task)}/instances/${task.instance_id}/completion`;

// Ola's own completion today, as the server sends it.
export const DONE_BY_YOU_TODAY: Completion = {
  completed_on: '2026-11-10',
  days_since: 0,
  completed_this_year: true,
  by: 'you',
  name: null,
};

/**
 * The Task as the server answers a completion: next instance 30 days on, done by Ola today
 * unless another `completion` is given.
 */
export function completedTask(task: Task, completion: Completion = DONE_BY_YOU_TODAY): Task {
  return {
    ...task,
    instance_id: `${task.instance_id.slice(0, -2)}99`,
    due_on: '2026-12-10',
    due_status: 'later',
    days_until_due: 30,
    completion,
  };
}

export type CompleteOutcome = 200 | 403 | 404 | 500 | 'network';

/**
 * Story 2.4: a Home's tasks that remember completions, like the server: `list` answers
 * GET …/tasks, and `complete(task, outcomes, gate)` answers that Task's completion POST with the
 * next outcome in `outcomes` (the last one repeats). A 200 stores completedTask(task), so a later
 * GET shows it. While `gate` is given, every POST waits for it, so a test can hold it pending.
 * `completion` is what a 200 stores and answers (default DONE_BY_YOU_TODAY).
 */
export function taskServer(tasks: readonly Task[] = OLAS_TASKS, completion: Completion = DONE_BY_YOU_TODAY) {
  let stored = [...tasks];
  let added = 0;
  const list: Handler = () => json(200, { tasks: stored });
  function complete(task: Task, outcomes: CompleteOutcome[] = [200], gate?: Promise<void>): Handler {
    let calls = 0;
    return async () => {
      const outcome = outcomes[Math.min(calls, outcomes.length - 1)];
      calls += 1;
      if (gate) await gate;
      if (outcome === 'network') throw new TypeError('Failed to fetch');
      if (outcome === 403) return json(403, { detail: 'Du har ikke tilgang til dette hjemmet.' });
      if (outcome === 404) return json(404, { detail: 'Fant ikke oppgaven.' });
      if (outcome === 500) return json(500, { detail: 'Internal Server Error' });
      const done = completedTask(task, completion);
      stored = stored.map((t) => (t.id === task.id ? done : t));
      return json(200, done);
    };
  }
  type AddOutcome = 201 | 403 | 409 | 422 | 500;
  /**
   * Story 2.6: the add POST. A 201 appends the new Task (so a later GET lists it, Must first) and
   * records the body in `bodies`; the others answer as the server would, with `message` for 409
   * and 422.
   */
  function add(outcome: AddOutcome = 201, bodies: unknown[] = [], message = 'Navnet er opptatt.'): Handler {
    return async (request) => {
      const body = (await request.json()) as NewTask;
      bodies.push(body);
      if (outcome === 403) return json(403, { detail: 'Du har ikke tilgang til dette hjemmet.' });
      if (outcome === 409 || outcome === 422) return json(outcome, { detail: message });
      if (outcome === 500) return json(500, { detail: 'Internal Server Error' });
      const entry = TASK_TYPES.task_types.find((t) => t.key === body.task_type);
      added += 1;
      const created: Task = {
        id: `00000000-0000-4000-8000-0000000000d${added}`,
        instance_id: `00000000-0000-4000-8000-0000000000e${added}`,
        task_type: body.task_type ?? null,
        name: entry ? entry.name : (body.name ?? '').trim(),
        classification: body.classification,
        frequency_days: body.frequency_days,
        due_on: '2026-12-10',
        due_status: 'later',
        days_until_due: 30,
        completion: null,
        last_completion: null,
        requires_photo_evidence: false,
        may_require_photo_evidence: Boolean(entry?.photo_evidence_eligible) && body.classification === 'must',
      };
      // Must first, otherwise in the order they came (the real server also sorts by due date).
      stored = [...stored, created].sort(
        (a, b) => Number(a.classification === 'should') - Number(b.classification === 'should'),
      );
      return json(201, created);
    };
  }
  /** Story 2.6: the archive DELETE; 204 removes the Task from later GETs (also when repeated). */
  function archive(outcome: 204 | 403 | 404 | 500 = 204): Handler {
    return async (request) => {
      if (outcome === 403) return json(403, { detail: 'Du har ikke tilgang til dette hjemmet.' });
      if (outcome === 404) return json(404, { detail: 'Fant ikke oppgaven.' });
      if (outcome === 500) return json(500, { detail: 'Internal Server Error' });
      const id = new URL(request.url).pathname.split('/').pop();
      stored = stored.filter((t) => t.id !== id);
      return new Response(null, { status: 204 });
    };
  }
  return { list, complete, add, archive };
}

export const TASK_TYPES: TaskTypes = {
  catalog_version: 1,
  task_types: [
    { key: 'vask-badet', name: 'Vask badet grundig', classification: 'must', frequency_days: 42, photo_evidence_eligible: false },
    { key: 'rens-sluket', name: 'Rens sluket', classification: 'must', frequency_days: 30, photo_evidence_eligible: true },
    { key: 'stekeovn', name: 'Vask stekeovnen', classification: 'should', frequency_days: 90, photo_evidence_eligible: false },
  ],
  frequencies: [7, 14, 30, 42, 60, 90, 182, 365],
};

/**
 * Signed in as Ola on load, with these Homes; each Home's members list holds only Ola, each
 * Home's tasks are OLAS_TASKS (none when it has no Tasks), and the catalog is TASK_TYPES.
 */
export function signedInWith(
  homes: readonly Home[] = [OLAS_HOME],
  allowed_types: HomeType[] = [],
  lived_in_home_id: string | null = null,
): Record<string, Handler> {
  return {
    'POST /api/auth/refresh': () => json(200, authResponse('a1')),
    'GET /api/auth/me': () => json(200, OLA),
    'GET /api/homes': () => json(200, homesResponse(homes, allowed_types, lived_in_home_id)),
    'GET /api/task-types': () => json(200, TASK_TYPES),
    ...Object.fromEntries(
      homes.flatMap((home) => [
        [`GET ${membersPath(home)}`, () => json(200, { members: [olaAs(home.role)] })],
        [`GET ${tasksPath(home)}`, () => json(200, { tasks: home.has_tasks ? OLAS_TASKS : [] })],
        [`GET ${summaryPath(home)}`, () => json(200, summaryFor())],
      ]),
    ),
    // Story 5.3: a Home that may show the guide has the default one; a test overrides it.
    ...Object.fromEntries(
      homes
        .filter((home) => home.can_view_guide)
        .flatMap((home) => Object.entries(guideServer(home))),
    ),
  };
}
