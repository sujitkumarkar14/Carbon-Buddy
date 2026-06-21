import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Card } from '@/components/ui/Card';
import { Icon } from '@/components/ui/Icon';

interface SignInPanelProps {
  onGuest: () => Promise<unknown>;
  onGoogle: () => Promise<unknown>;
  onEmailSignUp: (email: string, password: string) => Promise<unknown>;
  onEmailSignIn: (email: string, password: string) => Promise<unknown>;
}

export const SignInPanel = ({
  onGuest,
  onGoogle,
  onEmailSignUp,
  onEmailSignIn,
}: SignInPanelProps) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [status, setStatus] = useState('');
  const [busy, setBusy] = useState(false);

  const run = async (action: () => Promise<unknown>, success: string): Promise<void> => {
    setBusy(true);
    setError('');
    try {
      await action();
      setStatus(success);
    } catch (err) {
      setStatus('');
      setError(err instanceof Error ? err.message : 'Sign-in failed.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <Card title="Save your Carbon Twin" ariaLabel="Sign in options">
      <p className="mb-4 text-body-sm text-on-surface-variant">
        You are browsing as a guest on this device. Sign in to keep your profile, actions, and
        travel plans if you switch browsers or clear data.
      </p>
      <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap">
        <Button
          size="sm"
          disabled={busy}
          onClick={() => void run(onGuest, 'Continuing as guest on this device.')}
        >
          Continue as guest
        </Button>
        <Button
          size="sm"
          disabled={busy}
          variant="secondary"
          onClick={() => void run(onGoogle, 'Signed in with Google.')}
        >
          <Icon name="account_circle" size="sm" />
          Sign in with Google
        </Button>
      </div>
      <div className="mt-4 grid gap-3 border-t border-outline-variant/20 pt-4">
        <p className="text-label-md text-on-surface-variant">Or use email</p>
        <Input
          id="signin-email"
          label="Email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <Input
          id="signin-password"
          label="Password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        <div className="flex flex-wrap gap-2">
          <Button
            size="sm"
            disabled={busy}
            variant="ghost"
            onClick={() =>
              void run(() => onEmailSignUp(email, password), 'Account created and synced.')
            }
          >
            Create account
          </Button>
          <Button
            size="sm"
            disabled={busy}
            variant="ghost"
            onClick={() => void run(() => onEmailSignIn(email, password), 'Signed in and synced.')}
          >
            Sign in
          </Button>
        </div>
      </div>
      {status ? (
        <p role="status" className="mt-3 text-body-sm text-confidence-high">
          {status}
        </p>
      ) : null}
      {error ? (
        <p role="alert" className="mt-3 text-body-sm text-error">
          {error}
        </p>
      ) : null}
    </Card>
  );
};
