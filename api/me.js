import { bearer, verify } from './_auth.js'

export default function handler(req, res) {
  try {
    const u = verify(bearer(req))
    if (!u) return res.status(401).json({ error: 'Sessão expirada.' })
    return res.status(200).json({ user: u })
  } catch {
    return res.status(500).json({ error: 'Configuração de login ausente.' })
  }
}
