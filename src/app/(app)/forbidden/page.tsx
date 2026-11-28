import { ShieldX } from 'lucide-react';
import { EmptyState } from '@/components/ui/states';
import { LinkButton } from '@/components/ui/button';
import { Card } from '@/components/ui/card';

export default function Forbidden() {
  return (
    <Card>
      <EmptyState
        icon={<ShieldX className="h-6 w-6" />}
        title="You don’t have access to this page"
        description="Your role doesn’t include the permission required. Ask an Admin to update your role if you need it."
        action={<LinkButton href="/dashboard">Back to dashboard</LinkButton>}
      />
    </Card>
  );
}
