'use client';

import dynamic from 'next/dynamic';

// sonner is ~13 KB gzipped and only shows feedback after a user action, so the toast host is its own
// chunk, mounted right after hydration instead of riding in every page's initial JavaScript. Pages
// that call toast() already bundle sonner, so on those the chunk resolves without another request.
const Sonner = dynamic(() => import('sonner').then((m) => m.Toaster), { ssr: false });

export function Toaster() {
  return (
    <Sonner
      position="bottom-center"
      closeButton
      richColors
      toastOptions={{ classNames: { toast: 'rounded-card font-sans' } }}
    />
  );
}
