// Story 1.2: TanStack Query hooks, the only way components reach the API (AD-7).
import {
  MutationCache,
  QueryCache,
  QueryClient,
  useMutation,
  useMutationState,
  useQueries,
  useQuery,
  useQueryClient,
  type Query,
} from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { askTask, type ChatTurn } from './ai';
import { deleteAccount, fetchMe, register, signIn, signOut } from './auth';
import { ApiError } from './errors';
import { enablePush, forgetDevice, registerDevice } from './push';
import {
  createHome,
  fetchHomes,
  fetchMembers,
  leaveHome,
  MEMBER_MESSAGES,
  removeMember,
  type Home,
  type Homes,
} from './homes';
import { sendBroadcast } from './broadcast';
import { fetchPortfolio } from './portfolio';
import { fetchSummary } from './summary';
import { saveCadence, type CadenceDays } from './cadence';
import { dismissGuide, fetchGuide, type Guide } from './onboarding';
import {
  fetchPhotoEvidence,
  fetchPhotoImage,
  prepareImage,
  setPhotoEvidenceRequirement,
  uploadPhotoEvidence,
} from './photoEvidence';
import { acceptInvite, createInvite, fetchInvite } from './invites';
import { useSession } from './session';
import {
  addTask,
  adjustTask,
  archiveTask,
  completeTask,
  fetchTasks,
  fetchTaskTypes,
  setUpTasks,
  TASK_MESSAGES,
  type NewTask,
  type Task,
  type TaskChanges,
  type TaskChoice,
} from './tasks';

export function createQueryClient(): QueryClient {
  /**
   * Story 1.8: a 403 from any Home-scoped request means the caller lost access (removed, or
   * left in another tab), or a remove target is already gone. Refetch the Homes and members
   * lists, by prefix since there is no user id here, and let the pages' guards route from the
   * server's answer. The query that failed is left out, so it is never fetched again in a loop.
   * Story 2.1: the tasks lists too. Story 7.2: and the home screen's counts.
   */
  function onForbidden(error: Error, failed?: Query<unknown, unknown, unknown>) {
    if (!(error instanceof ApiError && error.status === 403)) return;
    // A query that already answered 403 is left out too: two of them (the home screen's tasks and
    // counts) would otherwise refetch each other for ever.
    const others = (query: Query) =>
      query !== failed && !(query.state.error instanceof ApiError && query.state.error.status === 403);
    // A fetch already under way may predate the lost access, so it is restarted (the default).
    // This cannot go on for ever, since each refused query is left out above.
    void client.invalidateQueries({ queryKey: ['homes'], predicate: others });
    void client.invalidateQueries({ queryKey: ['members'], predicate: others });
    void client.invalidateQueries({ queryKey: ['tasks'], predicate: others });
    void client.invalidateQueries({ queryKey: ['summary'], predicate: others });
  }

  const client = new QueryClient({
    queryCache: new QueryCache({ onError: (error, query) => onForbidden(error, query) }),
    mutationCache: new MutationCache({ onError: (error) => onForbidden(error) }),
    defaultOptions: {
      // A 401 is already refreshed and retried once by the client middleware.
      queries: { retry: false },
      mutations: { retry: false },
    },
  });
  return client;
}

export const meKey = ['auth', 'me'] as const;

export function useMe() {
  const session = useSession();
  return useQuery({
    queryKey: [...meKey, session?.user.id],
    queryFn: fetchMe,
    enabled: session !== null,
    initialData: session?.user,
  });
}

export function useSignIn() {
  return useMutation({ mutationFn: signIn });
}

export function useRegister() {
  return useMutation({ mutationFn: register });
}

export function useSignOut() {
  const queryClient = useQueryClient();
  return useMutation({
    // Story 3.1: this device's push row goes first, while the access token still works.
    mutationFn: async () => {
      await forgetDevice();
      await signOut();
    },
    onSettled: () => queryClient.clear(),
  });
}

// Story 1.10 (FR-25): after a deletion nothing of the account may stay in the cache.
export function useDeleteAccount() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: deleteAccount,
    onSuccess: () => queryClient.clear(),
  });
}

// Story 3.1: «Slå på varsler», and the silent registration when permission is already granted.
export function useEnablePush() {
  return useMutation({ mutationFn: enablePush });
}

export function useRegisterDevice() {
  return useMutation({ mutationFn: registerDevice });
}

// Story 1.3: keyed on the user, so one user's Homes are never shown to the next.
export function homesKey(userId: string | undefined) {
  return ['homes', userId] as const;
}

export function useHomes() {
  const session = useSession();
  return useQuery({
    queryKey: homesKey(session?.user.id),
    queryFn: fetchHomes,
    enabled: session !== null,
  });
}

/**
 * Story 2.2: the Homes list as the current page loaded it, for the tab bar. Never fetches by
 * itself: an observer that fetches would mount before the page's own and load the list twice.
 */
export function useLoadedHomes() {
  const session = useSession();
  return useQuery({ queryKey: homesKey(session?.user.id), queryFn: fetchHomes, enabled: false });
}

// Story 6.1: the Portfolio, keyed on the user. Refetched on mount and window focus (AD-10).
export function portfolioKey(userId: string | undefined) {
  return ['portfolio', userId] as const;
}

export function usePortfolio() {
  const session = useSession();
  return useQuery({
    queryKey: portfolioKey(session?.user.id),
    queryFn: fetchPortfolio,
    enabled: session !== null,
  });
}

// Story 1.5: keyed on the Home and the user. Refetched on mount and window focus, no polling.
export function membersKey(homeId: string, userId: string | undefined) {
  return ['members', homeId, userId] as const;
}

export function useMembers(homeId: string) {
  const session = useSession();
  return useQuery({
    queryKey: membersKey(homeId, session?.user.id),
    queryFn: () => fetchMembers(homeId),
    enabled: session !== null,
  });
}

// Story 2.1: the catalog is the same for everyone and changes only with a deploy.
export function useTaskTypes() {
  const session = useSession();
  return useQuery({
    queryKey: ['task-types'],
    queryFn: fetchTaskTypes,
    enabled: session !== null,
    staleTime: Infinity,
  });
}

// Story 2.1: keyed on the Home and the user, like the members list.
export function tasksKey(homeId: string, userId: string | undefined) {
  return ['tasks', homeId, userId] as const;
}

// Story 7.2: the counts on the home screen, keyed like the tasks list.
export function summaryKey(homeId: string, userId: string | undefined) {
  return ['summary', homeId, userId] as const;
}

function summaryQuery(homeId: string, userId: string | undefined) {
  return {
    queryKey: summaryKey(homeId, userId),
    queryFn: () => fetchSummary(homeId),
    enabled: userId !== undefined,
  };
}

export function useSummary(homeId: string) {
  return useQuery(summaryQuery(homeId, useSession()?.user.id));
}

/** One summary per Home, in the order given (the Landlord's list). */
export function useSummaries(homeIds: readonly string[]) {
  const userId = useSession()?.user.id;
  return useQueries({ queries: homeIds.map((homeId) => summaryQuery(homeId, userId)) });
}

/** The tasks query key for the signed-in user and this Home, with that user's id (Epic 2 retro). */
function useTasksScope(homeId: string) {
  const userId = useSession()?.user.id;
  return { userId, key: tasksKey(homeId, userId) };
}

export function useTasks(homeId: string) {
  const session = useSession();
  return useQuery({
    queryKey: tasksKey(homeId, session?.user.id),
    queryFn: () => fetchTasks(homeId),
    enabled: session !== null,
  });
}

/**
 * Story 2.1: on success the answer goes into the tasks cache and the Home is marked has_tasks
 * before the caller navigates, so the Home's overview (/hjem/<id>, Story 2.2) shows the list at
 * once and never sends the user back to setup. A 409 (set up meanwhile, e.g. in another tab)
 * waits for the server's Homes and tasks; the setup page's guard then routes to /hjem/<id>.
 * A 403 is the global handler's.
 */
export function useSetUpTasks(homeId: string) {
  const queryClient = useQueryClient();
  const session = useSession();
  const userId = session?.user.id;
  return useMutation({
    mutationFn: (tasks: TaskChoice[]) => setUpTasks(homeId, tasks),
    onSuccess: (tasks: Task[]) => {
      queryClient.setQueryData(tasksKey(homeId, userId), tasks);
      queryClient.setQueryData<Homes>(homesKey(userId), (old) =>
        old && { ...old, homes: old.homes.map((h) => (h.id === homeId ? { ...h, has_tasks: true } : h)) },
      );
    },
    onError: async (error) => {
      if (!(error instanceof ApiError && error.status === 409)) return;
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: tasksKey(homeId, userId) }),
        queryClient.refetchQueries({ queryKey: homesKey(userId) }),
      ]);
    },
  });
}

/**
 * Story 2.3: changes one Task. The answer replaces that Task in the cached list, so the form
 * shows the saved values at once; the list is then refetched so the order (Must first) comes
 * from the server. A 404 (the Task is gone from this Home) refetches too, and Task Detail's
 * guard returns to the overview. A 403 is the global handler's.
 */
export function useAdjustTask(homeId: string) {
  const queryClient = useQueryClient();
  const { key } = useTasksScope(homeId);
  return useMutation({
    mutationFn: ({ taskId, changes }: { taskId: string; changes: TaskChanges }) =>
      adjustTask(homeId, taskId, changes),
    onSuccess: (task: Task) => {
      queryClient.setQueryData<Task[]>(key, (old) => old?.map((t) => (t.id === task.id ? task : t)));
      void queryClient.invalidateQueries({ queryKey: key });
    },
    onError: (error) => {
      if (error instanceof ApiError && error.status === 404) void queryClient.invalidateQueries({ queryKey: key });
    },
  });
}

/**
 * Story 2.6: adds one Task. On success the one-time notice «La til «X».» is left for the
 * overview and the list is refetched (the new Task's place comes from the server's order); the
 * caller then navigates, so the list already shows it. A 409 or 422 refetches too, since the
 * cause may be a list that is behind (another Member added the same Task). A 403 is the global
 * handler's.
 */
export function useAddTask(homeId: string) {
  const queryClient = useQueryClient();
  const { userId, key } = useTasksScope(homeId);
  return useMutation({
    mutationFn: (task: NewTask) => addTask(homeId, task),
    onSuccess: async (task: Task) => {
      queryClient.setQueryData(noticeKey(userId), TASK_MESSAGES.added(task.name));
      await queryClient.refetchQueries({ queryKey: key });
    },
    onError: (error) => {
      if (error instanceof ApiError && (error.status === 409 || error.status === 422)) {
        void queryClient.invalidateQueries({ queryKey: key });
      }
    },
  });
}

/**
 * Story 2.6: archives a Task, leaves «Fjernet «X».» for the overview and refetches the list.
 * Task Detail's guard sends the user to the overview once the Task is gone from the list, and the
 * caller navigates there too; both end on the same page. A 404 (gone already) refetches. A 403
 * is the global handler's.
 */
export function useArchiveTask(homeId: string) {
  const queryClient = useQueryClient();
  const { userId, key } = useTasksScope(homeId);
  return useMutation({
    mutationFn: (task: Pick<Task, 'id' | 'name'>) => archiveTask(homeId, task.id),
    onSuccess: async (_data, task) => {
      // First, so the notice is there when the guard or the caller lands on the overview.
      queryClient.setQueryData(noticeKey(userId), TASK_MESSAGES.removed(task.name));
      await queryClient.refetchQueries({ queryKey: key });
    },
    onError: (error) => {
      if (error instanceof ApiError && error.status === 404) void queryClient.invalidateQueries({ queryKey: key });
    },
  });
}

/**
 * Story 5.1: asks the AI about a Task (the «?» popover); Story 5.2: the chat sends `history` too.
 * A mutation, not a query: every call
 * counts against the daily limit, so nothing is cached, refetched or retried on its own. A 404
 * (the Task was archived meanwhile) refetches the list, and Task Detail's guard routes. A 403 is
 * the global handler's.
 */
export function useAskTask(homeId: string) {
  const queryClient = useQueryClient();
  const { key } = useTasksScope(homeId);
  return useMutation({
    mutationFn: ({ taskId, question, history }: { taskId: string; question?: string; history?: ChatTurn[] }) =>
      askTask(homeId, taskId, question, history),
    onError: (error) => {
      if (error instanceof ApiError && error.status === 404) void queryClient.invalidateQueries({ queryKey: key });
    },
  });
}

// Story 2.4: the key of every pending tick in this Home, read by useTasksWithPending.
export function completeTaskKey(homeId: string, userId: string | undefined) {
  return ['complete-task', homeId, userId] as const;
}

// Story 2.4: how many quiet retries a transient failure gets (backoff 1 s, 2 s, … capped at
// 30 s, about two minutes in all); paused, not counted, while the browser is offline.
export const COMPLETE_RETRIES = 8;

/** A network error, 5xx, 408 or 429: worth sending again unchanged (the server is idempotent). */
export function isTransient(error: unknown): boolean {
  if (!(error instanceof ApiError)) return true;
  return error.status >= 500 || error.status === 408 || error.status === 429;
}

/**
 * Story 2.4 (AD-3, decisions 3 and 5): completes a Task's open instance. The checked state comes
 * from the pending mutation itself (useTasksWithPending), so nothing has to be rolled back by
 * hand and no refetch can flip the card while the request is under way. Transient failures
 * retry quietly; offline, TanStack pauses the mutation and sends it when the connection returns
 * (in memory only: a reload loses it, README). On success, an in-flight refetch is cancelled
 * (it may predate the completion) and the server's Task replaces the cached one in place; the
 * list is not refetched, so cards do not jump under the user's finger. Any other failure refetches
 * the list; the caller shows the message. A 403 is the global handler's.
 */
export function useCompleteTask(homeId: string) {
  const queryClient = useQueryClient();
  const { userId, key } = useTasksScope(homeId);
  return useMutation({
    mutationKey: completeTaskKey(homeId, userId),
    mutationFn: (task: Task) => completeTask(homeId, task),
    retry: (failureCount, error) => isTransient(error) && failureCount < COMPLETE_RETRIES,
    onSuccess: async (task: Task) => {
      await queryClient.cancelQueries({ queryKey: key });
      queryClient.setQueryData<Task[]>(key, (old) => old?.map((t) => (t.id === task.id ? task : t)));
      // The home screen's counts changed with it; a first load still under way would be stale.
      await queryClient.cancelQueries({ queryKey: summaryKey(homeId, userId) });
      void queryClient.invalidateQueries({ queryKey: summaryKey(homeId, userId) });
    },
    onError: (error) => {
      if (error instanceof ApiError && error.status === 403) return;
      void queryClient.invalidateQueries({ queryKey: key });
      void queryClient.invalidateQueries({ queryKey: summaryKey(homeId, userId) });
    },
  });
}

/** A Task as the overview shows it: `pending` while the user's tick is on its way. */
export type TaskView = Task & { pending: boolean };

/**
 * Story 2.4: the Home's tasks with every pending tick merged over the query data, so a refetch
 * («Oppdater», pull, focus, reconnect) never unchecks a card while its request is under way.
 */
export function useTasksWithPending(homeId: string) {
  const tasks = useTasks(homeId);
  const session = useSession();
  const pendingIds = useMutationState({
    filters: { mutationKey: completeTaskKey(homeId, session?.user.id), status: 'pending' },
    select: (mutation) => (mutation.state.variables as Task | undefined)?.id,
  });
  const pending = new Set(pendingIds);
  const views: TaskView[] | undefined = tasks.data?.map((task) => ({ ...task, pending: pending.has(task.id) }));
  return { tasks, views };
}

/**
 * Writes the new Home into the cache before the caller navigates, so "/" never sees the stale
 * empty list and bounces back to Create Home. A refetch then brings the server's allowed_types
 * and lived_in_home_id; until then the old ones stay, since the rule lives only on the server.
 */
export function useCreateHome() {
  const queryClient = useQueryClient();
  const session = useSession();
  return useMutation({
    mutationFn: createHome,
    onSuccess: (home) => {
      const key = homesKey(session?.user.id);
      queryClient.setQueryData<Homes>(key, (old) => ({
        homes: [home, ...(old?.homes ?? [])],
        // Kept until the refetch, never guessed here: the server answers a stale offer with 409.
        allowed_types: old?.allowed_types ?? [],
        lived_in_home_id: old?.lived_in_home_id ?? null,
        // Story 6.1: the Portfolio rule is the server's too, so no tab is guessed before the refetch.
        has_portfolio: old?.has_portfolio ?? false,
      }));
      void queryClient.invalidateQueries({ queryKey: key });
    },
  });
}

// Story 1.4: keyed on the token and the user, so a failed refresh (session gone) refetches
// the preview signed out instead of showing an error.
export function inviteKey(token: string, userId: string | undefined) {
  return ['invite', token, userId] as const;
}

export function useInvite(token: string) {
  const session = useSession();
  return useQuery({
    queryKey: inviteKey(token, session?.user.id),
    queryFn: () => fetchInvite(token),
  });
}

export function useSendBroadcast(homeId: string) {
  return useMutation({ mutationFn: (message: string) => sendBroadcast(homeId, message) });
}

/** The Homes are refetched on success, so the saved cadence shows wherever Home is read. */
export function useSaveCadence(homeId: string) {
  const queryClient = useQueryClient();
  const session = useSession();
  return useMutation({
    mutationFn: (days: CadenceDays) => saveCadence(homeId, days),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: homesKey(session?.user.id) }),
  });
}

/**
 * Story 5.3 (FR-16): the onboarding guide of a Home. Keyed on the signed-in user, since the
 * dismissal is per Member. Fetched only when the Home says the caller may view it.
 */
export function guideKey(homeId: string, userId: string | undefined) {
  return ['onboarding-guide', homeId, userId] as const;
}

export function useOnboardingGuide(homeId: string, enabled: boolean) {
  const session = useSession();
  return useQuery({
    queryKey: guideKey(homeId, session?.user.id),
    queryFn: () => fetchGuide(homeId),
    enabled: enabled && session !== null,
    retry: false,
  });
}

/**
 * Story 5.3: hides the card. The cached guide is marked dismissed at once, so the card goes away
 * without waiting; a failure puts it back and the card shows the message. A 403 is the global
 * handler's.
 */
export function useDismissGuide(homeId: string) {
  const queryClient = useQueryClient();
  const session = useSession();
  const key = guideKey(homeId, session?.user.id);
  return useMutation({
    mutationFn: () => dismissGuide(homeId),
    onMutate: async () => {
      await queryClient.cancelQueries({ queryKey: key });
      const before = queryClient.getQueryData<Guide>(key);
      queryClient.setQueryData<Guide>(key, (old) => old && { ...old, dismissed: true });
      return { before };
    },
    onError: (_error, _vars, context) => {
      if (context?.before) queryClient.setQueryData(key, context.before);
    },
  });
}

/**
 * Story 4.2 (AD-11): a Tenant completes a Task with a photo. Pessimistic on purpose: nothing is
 * shown as done until the server has answered, and the Task it answers with replaces the cached
 * one. A failure leaves the list as it was; the control shows the message and a retry.
 */
export function useUploadPhotoEvidence(homeId: string) {
  const queryClient = useQueryClient();
  const { key } = useTasksScope(homeId);
  return useMutation({
    mutationFn: async ({ task, file }: { task: Task; file: Blob }) =>
      uploadPhotoEvidence(homeId, task, await prepareImage(file)),
    onSuccess: async (task: Task) => {
      await queryClient.cancelQueries({ queryKey: key });
      queryClient.setQueryData<Task[]>(key, (old) => old?.map((t) => (t.id === task.id ? task : t)));
    },
    // A 409 (the Landlord dropped the requirement meanwhile) or a 404 (the Task is gone): the list
    // is refetched, so a stale upload box does not stay.
    onError: (error) => {
      if (error instanceof ApiError && (error.status === 409 || error.status === 404)) {
        void queryClient.invalidateQueries({ queryKey: key });
      }
    },
  });
}

/**
 * Story 4.1: one Task's requirement. The tasks are refetched on success and on a 409 or 404, so
 * the list shows what the server holds (a Task that may no longer require a photo drops out).
 */
export function useSetPhotoEvidence(homeId: string) {
  const queryClient = useQueryClient();
  const userId = useSession()?.user.id;
  const refresh = () => queryClient.invalidateQueries({ queryKey: tasksKey(homeId, userId) });
  return useMutation({
    mutationFn: ({ taskId, required }: { taskId: string; required: boolean }) =>
      setPhotoEvidenceRequirement(homeId, taskId, required),
    onSuccess: refresh,
    onError: (error) => {
      if (error instanceof ApiError && (error.status === 409 || error.status === 404)) void refresh();
    },
  });
}

/**
 * Story 4.3 (FR-19): the Landlord's view of a Task's current photo. The image is keyed on the
 * server's `uploaded_at`, so a replaced photo is fetched again and a stale one is never shown.
 * Refetched on mount, because the Tenant uploads from another device.
 */
export function usePhotoEvidence(homeId: string, taskId: string, enabled: boolean) {
  const userId = useSession()?.user.id;
  const info = useQuery({
    queryKey: ['photo-evidence', homeId, taskId, userId] as const,
    queryFn: () => fetchPhotoEvidence(homeId, taskId),
    enabled,
    staleTime: 0,
  });
  const uploadedAt = info.data?.uploaded_at;
  const image = useQuery({
    queryKey: ['photo-evidence-image', homeId, taskId, userId, uploadedAt] as const,
    queryFn: () => fetchPhotoImage(homeId, taskId),
    enabled: enabled && uploadedAt !== undefined,
    // The bytes under one `uploaded_at` never change, so they are kept for that key only briefly.
    gcTime: 60_000,
  });
  return { info, image };
}

export function useCreateInvite(homeId: string) {
  return useMutation({ mutationFn: () => createInvite(homeId) });
}

/**
 * Like useCreateHome: the joined Home goes first into the cache before the caller navigates
 * to "/" (the home screen, Story 7.2) (Story 2.2), so it is found there at once and never bounces to "/".
 */
export function useAcceptInvite(token: string) {
  const queryClient = useQueryClient();
  const session = useSession();
  return useMutation({
    mutationFn: () => acceptInvite(token),
    onSuccess: (home: Home) => {
      const key = homesKey(session?.user.id);
      queryClient.setQueryData<Homes>(key, (old) => ({
        homes: [home, ...(old?.homes ?? []).filter((h) => h.id !== home.id)],
        // Kept until the refetch, never guessed here: the server answers a stale offer with 409.
        allowed_types: old?.allowed_types ?? [],
        lived_in_home_id: old?.lived_in_home_id ?? null,
        // Story 6.1: the Portfolio rule is the server's too, so no tab is guessed before the refetch.
        has_portfolio: old?.has_portfolio ?? false,
      }));
      void queryClient.invalidateQueries({ queryKey: key });
      void queryClient.invalidateQueries({ queryKey: ['invite', token] });
    },
  });
}

// Story 1.8: a one-time message for the next page, kept in the query cache (not router state)
// so it survives the guards' redirects ("/hjem/<id>/medlemmer" → "/" → "/nytt-hjem") but not
// a reload.
export function noticeKey(userId: string | undefined) {
  return ['notice', userId] as const;
}

/**
 * The pending notice, taken once. Read in a task after mount, so the persistent aria-live region
 * is in the DOM (empty) before the text arrives and is announced; then removed from the cache,
 * so it is shown only once. StrictMode's first, cleaned-up effect never takes it.
 */
export function useNotice(): string | null {
  const queryClient = useQueryClient();
  const session = useSession();
  const userId = session?.user.id;
  const [notice, setNotice] = useState<string | null>(null);
  useEffect(() => {
    const key = noticeKey(userId);
    const timer = window.setTimeout(() => {
      const pending = queryClient.getQueryData<string>(key);
      if (!pending) return;
      setNotice(pending);
      queryClient.removeQueries({ queryKey: key, exact: true });
    });
    return () => window.clearTimeout(timer);
  }, [queryClient, userId]);
  return notice;
}

/**
 * Leaves the Home, stores «Du har forlatt «X».» for the next page, then waits for the Homes
 * refetch. No navigation and no placeholder: the guards route from the server's answer (to "/",
 * then to Create Home with the server's allowed_types when no Homes remain).
 */
export function useLeaveHome(home: Home) {
  const queryClient = useQueryClient();
  const session = useSession();
  return useMutation({
    mutationFn: () => leaveHome(home.id),
    onSuccess: async () => {
      queryClient.setQueryData(noticeKey(session?.user.id), MEMBER_MESSAGES.leftNotice(home.name));
      await queryClient.refetchQueries({ queryKey: homesKey(session?.user.id) });
    },
  });
}

/** Removes a Tenant, then waits for the members list to refetch without them. */
export function useRemoveMember(homeId: string) {
  const queryClient = useQueryClient();
  const session = useSession();
  return useMutation({
    mutationFn: (userId: string) => removeMember(homeId, userId),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: membersKey(homeId, session?.user.id) }),
  });
}
