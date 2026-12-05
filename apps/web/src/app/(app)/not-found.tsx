import { NotFoundMessage } from '@/components/ui/not-found-message';

/** notFound() inside the signed-in app renders within AppShell's <main>, so no second main here. */
export default function AppNotFound() {
  return <NotFoundMessage as="div" />;
}
