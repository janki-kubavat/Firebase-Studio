import React from 'react'

export * from './provider'
export * from './client-provider'
export * from './firestore/use-collection'
export * from './firestore/use-doc'

// Minimal shims for Firestore-like helpers used across the app
export function collection(_firestore: unknown, ...parts: string[]) {
  // return an object describing the collection path
  return { type: 'collection', path: parts.join('/') }
}

export function doc(_firestore: unknown, ...parts: string[]) {
  return { type: 'doc', path: parts.join('/') }
}

export function addDoc(collectionRef: { path: string }, data: any) {
  // call our backend to add a document
  return fetch(`/api/db/add?path=${encodeURIComponent(collectionRef.path)}`, {
    method: 'POST',
    body: JSON.stringify(data),
    headers: { 'Content-Type': 'application/json' },
  }).then((r) => r.json())
}

export function query(collectionRef: any, ..._args: any[]) {
  // keep metadata
  return collectionRef
}

export function orderBy() {
  return null
}

export function serverTimestamp() {
  return new Date().toISOString()
}

export const Timestamp = {
  fromDate: (d: Date) => d,
}

export type Timestamp = any;

export function useMemoFirebase<T>(factory: () => T, deps: any[]): T & { __memo?: boolean } {
  const result = React.useMemo(factory, deps)
  if (typeof result === 'object' && result !== null) (result as any).__memo = true
  return result as any
}

// Minimal stub for useFirestore for compatibility with existing code
export function useFirestore() {
  return {} as unknown
}

export async function setDoc(ref: { path: string }, data: any, _options?: any) {
  // For now map to add endpoint (upsert-like behavior is not implemented).
  return fetch(`/api/db/add?path=${encodeURIComponent(ref.path)}`, {
    method: 'POST',
    body: JSON.stringify(data),
    headers: { 'Content-Type': 'application/json' },
  }).then((r) => r.json())
}

export async function updateDoc(ref: { path: string }, data: any) {
  // Not implemented as a proper update; call add for compatibility
  return fetch(`/api/db/add?path=${encodeURIComponent(ref.path)}`, {
    method: 'POST',
    body: JSON.stringify(data),
    headers: { 'Content-Type': 'application/json' },
  }).then((r) => r.json())
}

export async function deleteDoc(ref: { path: string }) {
  // Delete not implemented; return a rejected promise to indicate unsupported operation
  return Promise.reject(new Error('deleteDoc is not supported in Mongo shim yet'))
}

