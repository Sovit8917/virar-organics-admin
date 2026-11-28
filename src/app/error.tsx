'use client';
import { Button } from '@/components/ui/button';
import { ErrorState } from '@/components/ui/states';

export default function RootError({ error, reset }: { error: Error; reset: () => void }) {
  return (
    <div className="mx-auto max-w-xl space-y-4 px-6 py-24">
      <ErrorState error={error} title="The console couldn’t load" />
      <p className="text-sm text-ink-600">Check that the backend is running and that <code>API_BASE_URL</code> in <code>.env.local</code> points to it.</p>
      <Button onClick={reset}>Try again</Button>
    </div>
  );
}
