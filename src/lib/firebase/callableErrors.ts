interface FirebaseErrorLike {
  code?: string;
  message?: string;
}

export const GENERIC_USER_ERROR = 'Something went wrong. Please try again.';

const looksLikeInternalError = (message: string): boolean =>
  /\b(429|500|502|503|504)\b/.test(message) ||
  /functions\//i.test(message) ||
  /HttpsError/i.test(message) ||
  /ECONNREFUSED|ENOTFOUND|ETIMEDOUT/i.test(message) ||
  /firebase|firestore|app.?check|resource-exhausted/i.test(message);

/** Maps Firebase callable / client errors to UX-safe copy (no status codes or stack traces). */
export const mapCallableError = (error: unknown): string => {
  const err = error as FirebaseErrorLike;
  const code = err?.code ?? '';

  switch (code) {
    case 'auth/configuration-not-found':
      return 'Anonymous sign-in is not set up. Enable Anonymous Authentication in Firebase Console.';
    case 'auth/popup-closed-by-user':
      return 'Sign-in was cancelled. Your local data is still on this device.';
    case 'auth/popup-blocked':
      return 'Sign-in popup was blocked. Allow popups for this site and try again.';
    case 'auth/unauthorized-domain':
      return 'This site is not authorized for sign-in. Contact support if this persists.';
    case 'auth/operation-not-allowed':
      return 'This sign-in method is not enabled yet. Try again later or use email.';
    case 'auth/cancelled-popup-request':
      return 'Sign-in was interrupted. Please try again.';
    case 'auth/account-exists-with-different-credential':
      return 'This email is linked to another sign-in method. Try email sign-in instead.';
    case 'auth/email-already-in-use':
      return 'This email already has an account. Sign in instead of creating a new one.';
    case 'auth/invalid-email':
      return 'Enter a valid email address.';
    case 'auth/weak-password':
      return 'Password should be at least 6 characters.';
    case 'auth/wrong-password':
    case 'auth/invalid-credential':
      return 'Email or password is incorrect.';
    case 'auth/network-request-failed':
      return 'Network error. Check your connection and try again.';
    case 'functions/resource-exhausted':
      return "You're doing that a lot. Please wait a moment and try again.";
    case 'functions/unauthenticated':
      return 'Session expired. Refresh the page and try again.';
    case 'functions/failed-precondition':
      return 'Security check failed. Refresh the page and try again.';
    case 'functions/invalid-argument':
      if (err.message && !looksLikeInternalError(err.message)) {
        return err.message;
      }
      return 'Please check your input and try again.';
    case 'functions/unavailable':
    case 'functions/deadline-exceeded':
      return 'Service is busy. Please try again shortly.';
    case 'functions/permission-denied':
      return 'You do not have permission for this action.';
    case 'functions/internal':
      return GENERIC_USER_ERROR;
    default:
      if (error instanceof Error && error.message && !looksLikeInternalError(error.message)) {
        return error.message;
      }
      return GENERIC_USER_ERROR;
  }
};

/** Prefer mapped callable message; fall back to page-specific copy when generic. */
export const mapUserFacingError = (error: unknown, fallback: string): string => {
  const mapped = mapCallableError(error);
  return mapped === GENERIC_USER_ERROR ? fallback : mapped;
};
