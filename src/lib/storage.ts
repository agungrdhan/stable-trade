import { useCallback, useSyncExternalStore } from 'react'
import type { z } from 'zod'

export function readStorage<T>(key: string, schema: z.ZodType<T>, defaultValue: T): T {
  const raw = localStorage.getItem(key)
  if (!raw) return defaultValue
  try {
    const parsed = schema.safeParse(JSON.parse(raw))
    return parsed.success ? parsed.data : defaultValue
  } catch {
    return defaultValue
  }
}

export function writeStorage<T>(key: string, value: T): void {
  localStorage.setItem(key, JSON.stringify(value))
}

// Every component reading the same key must share one in-memory snapshot,
// otherwise a write from one component's hook instance never reaches the
// others' (each plain useState would be its own island).
const listenersByKey = new Map<string, Set<() => void>>()
const cacheByKey = new Map<string, unknown>()

function getListeners(key: string): Set<() => void> {
  let listeners = listenersByKey.get(key)
  if (!listeners) {
    listeners = new Set()
    listenersByKey.set(key, listeners)
  }
  return listeners
}

export function useStoredState<T>(key: string, schema: z.ZodType<T>, defaultValue: T) {
  const subscribe = useCallback(
    (onStoreChange: () => void) => {
      const listeners = getListeners(key)
      listeners.add(onStoreChange)
      return () => listeners.delete(onStoreChange)
    },
    [key]
  )

  const getSnapshot = useCallback((): T => {
    if (!cacheByKey.has(key)) {
      cacheByKey.set(key, readStorage(key, schema, defaultValue))
    }
    return cacheByKey.get(key) as T
  }, [key, schema, defaultValue])

  const value = useSyncExternalStore(subscribe, getSnapshot)

  const update = useCallback(
    (next: T | ((prev: T) => T)) => {
      const prev = cacheByKey.has(key) ? (cacheByKey.get(key) as T) : readStorage(key, schema, defaultValue)
      const resolved = typeof next === 'function' ? (next as (prev: T) => T)(prev) : next
      cacheByKey.set(key, resolved)
      writeStorage(key, resolved)
      getListeners(key).forEach((listener) => listener())
    },
    [key, schema, defaultValue]
  )

  return [value, update] as const
}
