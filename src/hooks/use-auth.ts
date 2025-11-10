"use client";

import { useUser as useFirebaseUser } from '@/firebase';

// This hook is now a wrapper around the Firebase user hook.
// It can be used to add app-specific logic or data to the user object if needed in the future.

export function useAuth() {
  const { user, isUserLoading, userError } = useFirebaseUser();
  
  const status = isUserLoading ? 'loading' : user ? 'authenticated' : 'unauthenticated';

  return {
    user,
    status,
    isLoading: isUserLoading,
    error: userError,
  };
}
