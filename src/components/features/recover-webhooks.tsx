'use client';
import { useState } from 'react';
import { RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAction } from '@/components/ui/use-action';
import { useToast } from '@/components/ui/toast';
import { bff } from '@/lib/api/client';
import type { WebhookRecovery } from '@/lib/api/types';

export function RecoverWebhooksButton() {
  const { run, loading } = useAction();
  const toast = useToast();
  const [last, setLast] = useState<WebhookRecovery | null>(null);
  return (
    <div className="flex flex-col items-end gap-1">
      <Button
        variant="secondary"
        loading={loading}
        onClick={async () => {
          const r = await run(() => bff<WebhookRecovery>('POST', 'admin/payments/webhooks/recover'));
          if (r) {
            setLast(r);
            toast.success(`Webhook recovery finished: ${r.recovered ?? 0} recovered`);
          }
        }}
      >
        <RefreshCw className="h-4 w-4" /> Re-process failed webhooks
      </Button>
      {last && (
        <p className="text-xs text-ink-500">
          Recovered {last.recovered} · still unreconciled {last.stillUnreconciled} · failed {last.failed}
        </p>
      )}
    </div>
  );
}
