'use client'

import React, { createContext, useContext, ReactNode, useEffect, useState } from 'react'

interface UserPayload {
  id: string
  uid: string
  email: string
  displayName?: string | null
  photoURL?: string | null
}

interface FirebaseContextState {
  user: UserPayload | null
  isUserLoading: boolean
  userError: Error | null
  signInWithEmailAndPassword: (email: string, password: string) => Promise<UserPayload>
  createUserWithEmailAndPassword: (email: string, password: string) => Promise<UserPayload>
  signOut: () => Promise<void>
}

const FirebaseContext = createContext<FirebaseContextState | undefined>(undefined)

export const FirebaseProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<UserPayload | null>(null)
  const [isUserLoading, setIsUserLoading] = useState(true)
  const [userError, setUserError] = useState<Error | null>(null)

  const fetchMe = async () => {
    setIsUserLoading(true)
    try {
      const res = await fetch('/api/auth/me')
      const json = await res.json()
      // normalize user payload to include id and uid for compatibility with previous Firebase shape
      if (json.user) {
        const u = json.user as any
        setUser({ id: u.id || u.uid, uid: u.id || u.uid, email: u.email, displayName: u.displayName || null, photoURL: u.photoURL || null })
      } else {
        setUser(null)
      }
    } catch (e: any) {
      setUserError(e)
      setUser(null)
    } finally {
      setIsUserLoading(false)
    }
  }

  useEffect(() => {
    fetchMe()
  }, [])

  const signInWithEmailAndPassword = async (email: string, password: string) => {
    const res = await fetch('/api/auth/login', { method: 'POST', body: JSON.stringify({ email, password }), headers: { 'Content-Type': 'application/json' } })
    const json = await res.json()
    if (json.error) throw new Error(json.error)
    const u = json.user as any
    const userObj = { id: u.id || u.uid, uid: u.id || u.uid, email: u.email, displayName: u.displayName || null, photoURL: u.photoURL || null }
    setUser(userObj)
    return userObj
  }

  const createUserWithEmailAndPassword = async (email: string, password: string) => {
    const res = await fetch('/api/auth/signup', { method: 'POST', body: JSON.stringify({ email, password }), headers: { 'Content-Type': 'application/json' } })
    const json = await res.json()
    if (json.error) throw new Error(json.error)
    const u = json.user as any
    const userObj = { id: u.id || u.uid, uid: u.id || u.uid, email: u.email, displayName: u.displayName || null, photoURL: u.photoURL || null }
    setUser(userObj)
    return userObj
  }

  const signOut = async () => {
    await fetch('/api/auth/logout', { method: 'POST' })
    setUser(null)
  }

  return (
    <FirebaseContext.Provider value={{ user, isUserLoading, userError, signInWithEmailAndPassword, createUserWithEmailAndPassword, signOut }}>
      {children}
    </FirebaseContext.Provider>
  )
}

export function useFirebase() {
  const ctx = useContext(FirebaseContext)
  if (!ctx) throw new Error('useFirebase must be used inside FirebaseProvider')
  return ctx
}

export function useUser() {
  const { user, isUserLoading, userError } = useFirebase()
  return { user, isUserLoading, userError }
}

export function useAuth() {
  // return the sign-in functions directly for compatibility
  const { signInWithEmailAndPassword, createUserWithEmailAndPassword, signOut } = useFirebase()
  return { signInWithEmailAndPassword, createUserWithEmailAndPassword, signOut }
}
