'use client'

import { useState, useEffect } from 'react'

type WithId<T> = T & { id: string }

export interface UseDocResult<T> {
  data: WithId<T> | null
  isLoading: boolean
  error: Error | null
}

export function useDoc<T = any>(memoizedDocRef: { path: string } | null | undefined): UseDocResult<T> {
  const [data, setData] = useState<WithId<T> | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<Error | null>(null)

  useEffect(() => {
    if (!memoizedDocRef) {
      setData(null)
      setIsLoading(false)
      setError(null)
      return
    }

    let mounted = true
    const path = memoizedDocRef.path

    const fetchData = async () => {
      setIsLoading(true)
      try {
        const res = await fetch(`/api/db/get?path=${encodeURIComponent(path)}`)
        const json = await res.json()
        if (!mounted) return
        // expecting a single doc array or object
        if (Array.isArray(json)) setData(json[0] || null)
        else setData(json || null)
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
    const iv = setInterval(fetchData, 2000)
    return () => { mounted = false; clearInterval(iv) }
  }, [memoizedDocRef?.path])

  return { data, isLoading, error }
}