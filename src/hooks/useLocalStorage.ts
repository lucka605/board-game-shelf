import { useCallback, useState } from 'react'
import type { Dispatch, SetStateAction } from 'react'
import { errorMessage } from '../lib/schemas'
export function useLocalStorage<T>(key: string, initialValue: T, validate?: (value: unknown) => value is T) {
 const [initial] = useState(() => {
  try {
   const raw = localStorage.getItem(key); const value: unknown = raw === null ? initialValue : JSON.parse(raw)
   if (validate && !validate(value)) throw new Error('Saved session is invalid. Sign in again.')
   return { value: value as T, error: null as string | null }
  } catch (error) { return { value: initialValue, error: `Could not restore saved data: ${errorMessage(error)}` } }
 })
 const [value, setValue] = useState<T>(initial.value); const [error, setError] = useState<string | null>(initial.error)
 const setStoredValue: Dispatch<SetStateAction<T>> = useCallback(next => {
  try {
   const result = typeof next === 'function' ? (next as (previous: T) => T)(value) : next
   localStorage.setItem(key, JSON.stringify(result)); setValue(result); setError(null)
  } catch (cause) { const message = `Could not save data: ${errorMessage(cause)}`; setError(message); throw new Error(message) }
 }, [key, value])
 return [value, setStoredValue, error] as const
}
