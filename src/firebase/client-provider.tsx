'use client'

import React, { type ReactNode } from 'react'
import { FirebaseProvider } from './provider'

export function FirebaseClientProvider({ children }: { children: ReactNode }) {
  // New provider does not need any external SDK initialization.
  return <FirebaseProvider>{children}</FirebaseProvider>
}