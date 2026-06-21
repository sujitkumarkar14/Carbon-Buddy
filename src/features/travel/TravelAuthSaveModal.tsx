import { SavePlanPrompt } from '@/components/auth/SavePlanPrompt';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';

interface TravelAuthSaveModalProps {
  savePromptOpen: boolean;
  authMode: 'signup' | 'signin' | null;
  authError: string;
  email: string;
  password: string;
  onClosePrompt: () => void;
  onCloseAuth: () => void;
  onEmailChange: (value: string) => void;
  onPasswordChange: (value: string) => void;
  onSaveGuest: () => void;
  onSaveSignedIn: () => void;
  onGoogle: () => void;
  onEmailSignUp: () => void;
  onEmailSignIn: () => void;
  onEmailAuth: () => void;
}

export const TravelAuthSaveModal = ({
  savePromptOpen,
  authMode,
  authError,
  email,
  password,
  onClosePrompt,
  onCloseAuth,
  onEmailChange,
  onPasswordChange,
  onSaveGuest,
  onSaveSignedIn,
  onGoogle,
  onEmailSignUp,
  onEmailSignIn,
  onEmailAuth,
}: TravelAuthSaveModalProps) => (
  <>
    <SavePlanPrompt
      open={savePromptOpen}
      onClose={onClosePrompt}
      onSaveGuest={onSaveGuest}
      onSaveSignedIn={onSaveSignedIn}
      onGoogle={onGoogle}
      onEmailSignUp={onEmailSignUp}
      onEmailSignIn={onEmailSignIn}
    />
    {authError ? (
      <p role="alert" className="text-body-sm text-error">
        {authError}
      </p>
    ) : null}
    {authMode ? (
      <Modal
        open
        title={authMode === 'signup' ? 'Sign up with email' : 'Sign in with email'}
        titleId="travel-auth-title"
        onClose={onCloseAuth}
      >
        <div className="mt-4 grid gap-3">
          <Input
            id="auth-email"
            label="Email"
            type="email"
            value={email}
            onChange={(e) => onEmailChange(e.target.value)}
          />
          <Input
            id="auth-password"
            label="Password"
            type="password"
            value={password}
            onChange={(e) => onPasswordChange(e.target.value)}
          />
          <Button onClick={onEmailAuth}>
            {authMode === 'signup' ? 'Create account and save' : 'Sign in and save'}
          </Button>
          <Button variant="ghost" onClick={onCloseAuth}>
            Cancel
          </Button>
        </div>
      </Modal>
    ) : null}
  </>
);
