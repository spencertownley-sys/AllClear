import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Logo } from '@/components/nav/app-shell';

/**
 * The "page doesn't exist" message. Rendered as `<main>` on its own (unknown URLs) and as a `<div>`
 * inside the signed-in AppShell, which already provides the page's one main landmark.
 */
export function NotFoundMessage({ as: Tag = 'main' }: { as?: 'main' | 'div' }) {
  return (
    <Tag className="flex min-h-full flex-col items-center justify-center gap-4 px-4 py-16 text-center">
      <Logo />
      <h1 className="text-2xl font-semibold">That page doesn&apos;t exist</h1>
      <p className="max-w-sm text-sm text-slate-600">The link may be old, or the location may have been removed.</p>
      <Button asChild>
        <Link href="/dashboard">Go to your dashboard</Link>
      </Button>
    </Tag>
  );
}
