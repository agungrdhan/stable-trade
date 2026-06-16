import { useCallback, useState } from 'react'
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

export function useStoredState<T>(key: string, schema: z.ZodType<T>, defaultValue: T) {
  const [value, setValue] = useState<T>(() => readStorage(key, schema, defaultValue))

  const update = useCallback(
    (next: T | ((prev: T) => T)) => {
      setValue((prev) => {
        const resolved = typeof next === 'function' ? (next as (prev: T) => T)(prev) : next
        writeStorage(key, resolved)
        return resolved
      })
    },
    [key]
  )

  return [value, update] as const
}
