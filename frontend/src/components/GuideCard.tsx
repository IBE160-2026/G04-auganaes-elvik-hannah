// Moved from the Task Overview to the home screen in Story 7.2 (FR-27).
import type { Home } from '../api/homes';
import { useDismissGuide, useOnboardingGuide } from '../api/queries';
import { OnboardingGuide } from './OnboardingGuide';

/**
 * Story 5.3 (FR-16): a new Tenant's onboarding card at the home screen until dismissed. The
 * server says whether it is dismissed (per Member); a failed load shows nothing, since the card
 * must never get in the way of the tasks. A dismissal that fails brings the card back.
 */
export function GuideCard({ home }: { home: Home }) {
  const guide = useOnboardingGuide(home.id, true);
  const dismiss = useDismissGuide(home.id);
  if (!guide.data || guide.data.dismissed) return null;
  return (
    <OnboardingGuide
      guide={guide.data}
      dismissing={dismiss.isPending}
      dismissFailed={dismiss.isError}
      onDismiss={() => dismiss.mutate()}
    />
  );
}
