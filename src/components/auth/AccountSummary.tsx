import type { User } from 'firebase/auth';
import type { AuthMethod } from '@/lib/firebase/auth';
import { userDisplayName } from '@/lib/firebase/authSync';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';

interface AccountSummaryProps {
  user: User;
  method: AuthMethod;
  onLogout: () => void;
}

const methodLabel = (method: AuthMethod): string => {
  if (method === 'google') return 'Google account';
  if (method === 'email') return 'Email account';
  return 'Guest';
};

export const AccountSummary = ({ user, method, onLogout }: AccountSummaryProps) => (
  <Card title="Your account" ariaLabel="Signed-in account">
    <div className="flex items-start gap-4">
      {user.photoURL ? (
        <img
          src={user.photoURL}
          alt=""
          className="h-14 w-14 rounded-full border border-outline-variant/30"
        />
      ) : (
        <div
          aria-hidden
          className="flex h-14 w-14 items-center justify-center rounded-full bg-primary-container/20 text-lg font-semibold text-primary"
        >
          {userDisplayName(user).slice(0, 1).toUpperCase()}
        </div>
      )}
      <div className="min-w-0 flex-1">
        <p className="text-title-md">{userDisplayName(user)}</p>
        {user.email ? <p className="text-body-sm text-on-surface-variant">{user.email}</p> : null}
        <p className="mt-1 text-label-md text-on-surface-variant">
          {methodLabel(method)} · synced across devices
        </p>
      </div>
    </div>
    <Button variant="outline" size="sm" className="mt-4" onClick={onLogout}>
      Sign out
    </Button>
  </Card>
);
