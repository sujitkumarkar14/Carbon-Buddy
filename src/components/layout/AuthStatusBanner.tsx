import { useEffect, useState } from 'react';
import { ensureAnonymousAuth, initFirebase } from '@/lib/firebase/client';
import { config } from '@/lib/config/config';

export const AuthStatusBanner = () => {
  const [authWarning, setAuthWarning] = useState('');

  useEffect(() => {
    if (!config.isFirebaseConfigured()) return;
    initFirebase();
    void ensureAnonymousAuth().catch(() => {
      setAuthWarning(
        'Anonymous sign-in is unavailable. Enable it in Firebase Console to sync your profile across devices.',
      );
    });
  }, []);

  if (!authWarning) return null;

  return (
    <div
      role="status"
      className="border-b border-confidence-estimate/30 bg-confidence-estimate/10 px-4 py-2 text-center text-body-sm text-confidence-estimate"
    >
      {authWarning}
    </div>
  );
};
