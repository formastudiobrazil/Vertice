import { createContext, useCallback, useContext, useEffect, useState } from 'react'

const KEY = 'vertice_token'
const Ctx = createContext(null)
const DEV = import.meta.env.DEV // em "npm run dev" não há /api: entra com qualquer e-mail e senha

export function AuthProvider({ children }) {
  const [user, setUser] = useState(undefined) // undefined = checando, null = deslogado

  useEffect(() => {
    let token = null
    try { token = localStorage.getItem(KEY) } catch {}
    if (!token) return setUser(null)
    if (DEV) { try { return setUser(JSON.parse(localStorage.getItem(KEY + '_dev'))) } catch { return setUser(null) } }
    fetch('/api/me', { headers: { Authorization: `Bearer ${token}` } })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => setUser(d?.user || null))
      .catch(() => setUser(null))
  }, [])

  const login = useCallback(async (email, senha) => {
    if (DEV) {
      const u = { email, nome: email.split('@')[0], master: true }
      localStorage.setItem(KEY, 'dev'); localStorage.setItem(KEY + '_dev', JSON.stringify(u)); setUser(u)
      return
    }
    const r = await fetch('/api/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email, senha }) })
    const d = await r.json().catch(() => ({}))
    if (!r.ok) throw new Error(d.error || 'Não foi possível entrar.')
    try { localStorage.setItem(KEY, d.token) } catch {}
    setUser(d.user)
  }, [])

  const logout = useCallback(() => {
    try { localStorage.removeItem(KEY); localStorage.removeItem(KEY + '_dev') } catch {}
    setUser(null)
  }, [])

  return <Ctx.Provider value={{ user, login, logout }}>{children}</Ctx.Provider>
}

export const useAuth = () => useContext(Ctx)
export const getToken = () => { try { return localStorage.getItem(KEY) } catch { return null } }
