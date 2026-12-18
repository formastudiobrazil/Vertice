import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import { getDefaultState } from './data/defaults'

const KEY = 'vertice_hub_v2'
const Ctx = createContext(null)

function load() {
  try {
    const raw = localStorage.getItem(KEY)
    return raw ? { ...getDefaultState(), ...JSON.parse(raw) } : getDefaultState()
  } catch {
    return getDefaultState()
  }
}

export function StoreProvider({ children }) {
  const [state, setState] = useState(load)
  const [toasts, setToasts] = useState([])

  useEffect(() => {
    try { localStorage.setItem(KEY, JSON.stringify(state)) } catch {}
  }, [state])

  const update = useCallback((fn) => setState((prev) => { const next = structuredClone(prev); fn(next); return next }), [])
  const reset = useCallback(() => setState(getDefaultState()), [])
  const toast = useCallback((msg, type = 'info') => {
    const id = Math.random().toString(36).slice(2)
    setToasts((t) => [...t, { id, msg, type }])
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 2600)
  }, [])

  return <Ctx.Provider value={{ state, update, reset, toast, toasts }}>{children}</Ctx.Provider>
}

export const useStore = () => useContext(Ctx)
