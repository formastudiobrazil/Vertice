import { checkPassword, isMaster, issue, users } from './_auth.js'

const ERRO = 'E-mail ou senha incorretos.'
const tentativas = new Map() // limite simples por IP (por instância)

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Método não permitido.' })
  const ip = String(req.headers['x-forwarded-for'] || '').split(',')[0] || 'x'
  const t = tentativas.get(ip) || { n: 0, at: Date.now() }
  if (Date.now() - t.at > 10 * 60 * 1000) { t.n = 0; t.at = Date.now() }
  if (t.n >= 10) return res.status(429).json({ error: 'Muitas tentativas. Aguarde alguns minutos.' })

  try {
    const email = String(req.body?.email || '').trim().toLowerCase()
    const senha = String(req.body?.senha || '')
    const u = users().find((x) => x.email === email)
    if (!u || !checkPassword(u, senha)) {
      t.n++; tentativas.set(ip, t)
      await new Promise((r) => setTimeout(r, 400))
      return res.status(401).json({ error: ERRO })
    }
    tentativas.delete(ip)
    return res.status(200).json({ token: issue(u), user: { email: u.email, nome: u.nome, master: isMaster(u.email) } })
  } catch (e) {
    return res.status(500).json({ error: 'Login indisponível. Confira as variáveis VERTICE_USERS e VERTICE_SECRET na Vercel.' })
  }
}
