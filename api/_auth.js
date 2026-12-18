import crypto from 'node:crypto'

// Usuários vêm da variável de ambiente VERTICE_USERS na Vercel:
//   email1@empresa.com:senha1:Nome 1,email2@empresa.com:senha2:Nome 2
// Assinatura dos tokens: VERTICE_SECRET (texto longo e aleatório).
const TTL = 1000 * 60 * 60 * 12 // 12 horas

export function users() {
  return String(process.env.VERTICE_USERS || '')
    .split(',')
    .map((r) => r.trim())
    .filter(Boolean)
    .map((r) => { const [email, senha, ...nome] = r.split(':'); return { email: email.trim().toLowerCase(), senha, nome: nome.join(':').trim() || email.split('@')[0] } })
}

const secret = () => {
  const s = process.env.VERTICE_SECRET
  if (!s || s.length < 16) throw new Error('VERTICE_SECRET não configurado')
  return s
}
const sign = (data) => crypto.createHmac('sha256', secret()).update(data).digest('base64url')

export function safeEqual(a, b) {
  const x = Buffer.from(String(a)), y = Buffer.from(String(b))
  return x.length === y.length && crypto.timingSafeEqual(x, y)
}

export function issue(user) {
  const body = Buffer.from(JSON.stringify({ e: user.email, n: user.nome, x: Date.now() + TTL })).toString('base64url')
  return `${body}.${sign(body)}`
}

export function verify(token) {
  const [body, sig] = String(token || '').split('.')
  if (!body || !sig || !safeEqual(sig, sign(body))) return null
  const p = JSON.parse(Buffer.from(body, 'base64url').toString())
  if (p.x < Date.now()) return null
  if (!users().some((u) => u.email === p.e)) return null // usuário removido perde acesso
  return { email: p.e, nome: p.n }
}

export const bearer = (req) => (req.headers.authorization || '').replace(/^Bearer\s+/i, '')
