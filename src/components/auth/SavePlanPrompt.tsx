import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { useAuth } from '@/hooks/useAuth';
import { userDisplayName } from '@/lib/firebase/authSync';

interface SavePlanPromptProps {
  open: boolean;
  onClose: () => void;
  onSaveGuest: () => void;
  onSaveSignedIn: () => void;
  onGoogle: () => void;
  onEmailSignUp: () => void;
  onEmailSignIn: () => void;
}

export const SavePlanPrompt = ({
  open,
  onClose,
  onSaveGuest,
  onSaveSignedIn,
  onGoogle,
  onEmailSignUp,
  onEmailSignIn,
}: SavePlanPromptProps) => {
  const { user, loading, signedIn } = useAuth();
  const [error, setError] = useState('');

  const run = (action: () => void | Promise<void>): void => {
    setError('');
    void Promise.resolve(action()).catch((err: unknown) => {
      setError(err instanceof Error ? err.message : 'Could not complete save.');
    });
  };

  return (
    <Modal
      open={open}
      title={signedIn ? 'Save plan to your account' : 'Save this plan across devices'}
      titleId="save-plan-title"
      onClose={onClose}
    >
      {!loading && signedIn && user ? (
        <>
          <p className="mt-2 text-body-sm text-muted-foreground">
            Signed in as{' '}
            <span className="font-medium text-foreground">{userDisplayName(user)}</span>. Your route
            and preferences entered before sign-in will be saved to this account.
          </p>
          <div className="mt-4 flex flex-col gap-2">
            <Button size="sm" onClick={() => run(onSaveSignedIn)}>
              Save to my account
            </Button>
            <Button size="sm" variant="ghost" onClick={onClose}>
              Cancel
            </Button>
          </div>
        </>
      ) : (
        <>
          <p className="mt-2 text-body-sm text-muted-foreground">
            Your current route stays on this screen while you sign in. Guest saves work on this
            device until you upgrade to a full account.
          </p>
          <div className="mt-4 flex flex-col gap-2">
            <Button size="sm" onClick={() => run(onSaveGuest)}>
              Save on this device (guest)
            </Button>
            <Button size="sm" variant="secondary" onClick={() => run(onGoogle)}>
              Sign in with Google and save
            </Button>
            <Button size="sm" variant="ghost" onClick={() => run(onEmailSignUp)}>
              Create account with email
            </Button>
            <Button size="sm" variant="ghost" onClick={() => run(onEmailSignIn)}>
              Sign in with email
            </Button>
            <Button size="sm" variant="ghost" onClick={onClose}>
              Cancel
            </Button>
          </div>
        </>
      )}

      {error ? (
        <p role="alert" className="mt-3 text-body-sm text-error">
          {error}
        </p>
      ) : null}
    </Modal>
  );
};
