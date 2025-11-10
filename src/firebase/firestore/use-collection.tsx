'use client'

import { useState, useEffect } from 'react'

export type WithId<T> = T & { id: string }

export interface UseCollectionResult<T> {
  data: WithId<T>[] | null
  isLoading: boolean
  error: Error | null
}

// memoizedTargetRefOrQuery is expected to be the shim object created by collection()/query()
export function useCollection<T = any>(memoizedTargetRefOrQuery: any | null | undefined): UseCollectionResult<T> {
  const [data, setData] = useState<WithId<T>[] | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<Error | null>(null)

  useEffect(() => {
    if (!memoizedTargetRefOrQuery) {
      setData(null)
      setIsLoading(false)
      setError(null)
      return
    }

    let mounted = true
    const path = memoizedTargetRefOrQuery.path

    const fetchData = async () => {
      setIsLoading(true)
      try {
        const res = await fetch(`/api/db/get?path=${encodeURIComponent(path)}`)
        const json = await res.json()
        if (!mounted) return
        setData(Array.isArray(json) ? json : null)
        setError(null)
      } catch (e: any) {
        if (!mounted) return
        setError(e)
        setData(null)
      } finally {
        if (mounted) setIsLoading(false)
      }
    }

    fetchData()
    const iv = setInterval(fetchData, 2000) // simple polling for near-realtime
    return () => { mounted = false; clearInterval(iv) }
  }, [memoizedTargetRefOrQuery?.path])

  return { data, isLoading, error }
}