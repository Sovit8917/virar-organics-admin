'use client';
import { useCallback, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ApiError } from '@/lib/api/errors';
import { useToast } from './toast';

/**
 * Runs a mutation, surfaces backend errors, toasts on success and refreshes server data.
 * `fieldErrors` carries the backend's per-field validation messages (Zod `details`).
 */
export function useAction() {
  const router = useRouter();
  const toast = useToast();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const run = useCallback(
    async <T,>(fn: () => Promise<T>, opts?: { success?: string; refresh?: boolean }): Promise<T | undefined> => {
      setLoading(true);
      setError(null);
      setFieldErrors({});
      try {
        const result = await fn();
        if (opts?.success) toast.success(opts.success);
        if (opts?.refresh !== false) router.refresh();
        return result;
      } catch (e) {
        if (e instanceof ApiError) {
          setError(e.message);
          setFieldErrors(e.fieldErrors);
          toast.error(e.message);
        } else {
          setError('Something went wrong.');
          toast.error('Something went wrong.');
        }
        return undefined;
      } finally {
        setLoading(false);
      }
    },
    [router, toast],
  );

  const reset = useCallback(() => {
    setError(null);
    setFieldErrors({});
  }, []);

  return { run, loading, error, fieldErrors, reset };
}
