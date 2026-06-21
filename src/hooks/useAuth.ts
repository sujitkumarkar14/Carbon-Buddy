import { useEffect, useState } from 'react';
import type { User } from 'firebase/auth';
import {
  authMethodLabel,
  isSignedInUser,
  subscribeAuth,
  userDisplayName,
} from '@/lib/firebase/auth';

export const useAuth = (): {
  user: User | null;
  method: ReturnType<typeof authMethodLabel>;
  loading: boolean;
  signedIn: boolean;
  displayName: string;
} => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsub = subscribeAuth((next) => {
      setUser(next);
      setLoading(false);
    });
    return unsub;
  }, []);

  return {
    user,
    method: authMethodLabel(user),
    loading,
    signedIn: isSignedInUser(user),
    displayName: userDisplayName(user),
  };
};
