import { useCallback } from 'react'
import { useSearchParams } from 'react-router'

type ParamValue = string | number | null | undefined

export function useUrlParams() {
  const [params, setParams] = useSearchParams()

  const get = useCallback((key: string, fallback = ''): string => params.get(key) ?? fallback, [params])

  const getPage = useCallback((): number => {
    const page = Number(params.get('page'))
    return Number.isInteger(page) && page > 0 ? page : 1
  }, [params])

  const set = useCallback(
    (updates: Record<string, ParamValue>) => {
      setParams(
        (prev) => {
          const next = new URLSearchParams(prev)
          for (const [key, value] of Object.entries(updates)) {
            if (value === null || value === undefined || value === '') next.delete(key)
            else next.set(key, String(value))
          }
          if (!('page' in updates)) next.delete('page')
          if (next.get('page') === '1') next.delete('page')
          return next
        },
        { replace: true },
      )
    },
    [setParams],
  )

  const clear = useCallback(
    (keys: string[]) => set(Object.fromEntries(keys.map((key) => [key, null]))),
    [set],
  )

  return { params, get, getPage, set, clear }
}
