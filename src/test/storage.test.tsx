import { act, renderHook } from '@testing-library/react'
import { beforeEach, expect, it, vi } from 'vitest'
import { useLocalStorage } from '../hooks/useLocalStorage'
beforeEach(() => {
  localStorage.clear()
  vi.restoreAllMocks()
})
it('persists generic values and applies multiple functional updates in sequence', () => {
  const { result } = renderHook(() => useLocalStorage<number[]>('numbers', []))
  act(() => {
    result.current[1]((old) => [...old, 1])
    result.current[1]((old) => [...old, 2])
  })
  expect(result.current[0]).toEqual([1, 2])
  expect(JSON.parse(localStorage.getItem('numbers') || 'null')).toEqual([1, 2])
})
it('falls back safely and reports malformed JSON', () => {
  localStorage.setItem('numbers', '{broken')
  const { result } = renderHook(() => useLocalStorage('numbers', [3]))
  expect(result.current[0]).toEqual([3])
  expect(result.current[2]).toContain('Could not restore')
})
it('validates parsed values when a guard is supplied', () => {
  localStorage.setItem('count', '"incorrect"')
  const { result } = renderHook(() =>
    useLocalStorage(
      'count',
      0,
      (value): value is number => typeof value === 'number',
    ),
  )
  expect(result.current[0]).toBe(0)
  expect(result.current[2]).toBeTruthy()
})
it('keeps the last value and reports write errors', () => {
  const { result } = renderHook(() => useLocalStorage('count', 0))
  vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
    throw new Error('Quota exceeded')
  })
  act(() => {
    expect(() => result.current[1](2)).toThrow('Could not save')
  })
  expect(result.current[0]).toBe(0)
  expect(result.current[2]).toContain('Quota exceeded')
})
