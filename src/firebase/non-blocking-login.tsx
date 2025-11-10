'use client'

// Non-blocking helpers that call the provider's auth methods without awaiting them.
// authInstance is expected to be the object returned by our FirebaseProvider shim.

export function initiateAnonymousSignIn(_authInstance: any): void {
  // Not implemented for Mongo-based auth; no-op.
}

export function initiateEmailSignUp(authInstance: any, email: string, password: string): void {
  // CRITICAL: Do not await - fire and forget
  authInstance?.createUserWithEmailAndPassword?.(email, password).catch(() => {});
}

export function initiateEmailSignIn(authInstance: any, email: string, password: string): void {
  authInstance?.signInWithEmailAndPassword?.(email, password).catch(() => {});
}
