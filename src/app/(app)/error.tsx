'use client';
import { Button } from '@/components/ui/button';
import { ErrorState } from '@/components/ui/states';

export default function Error({ error, reset }: { error: Error; reset: () => void }) {
  return (
    <div className="space-y-4">
      <ErrorState error={error} title="This page failed to load" />
      <Button variant="secondary" onClick={reset}>
        Try again
      </Button>
    </div>
  );
}
