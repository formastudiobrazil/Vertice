import { bearer, verify } from './_auth.js'
import { getJSON, persistente, setJSON } from './_store.js'

const KEY = 'vertice:tickets'
const CATS = ['Dúvida', 'Problema técnico', 'Agentes de IA', 'Canais e integrações', 'Cobrança e plano', 'Sugestão']
const STATUS = ['aberto', 'andamento', 'resolvido']
const txt = (v, n) => String(v || '').trim().slice(0, n)
const id = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7)

export default async function handler(req, res) {
  let u
  try { u = verify(bearer(req)) } catch { return res.status(500).json({ error: 'Configuração de login ausente.' }) }
  if (!u) return res.status(401).json({ error: 'Sessão expirada. Entre de novo.' })

  try {
    const all = await getJSON(KEY, [])
    const mine = (t) => u.master || t.email === u.email

    if (req.method === 'GET') {
      const list = all.filter(mine).sort((a, b) => b.atualizadoEm - a.atualizadoEm)
      return res.status(200).json({ tickets: list, persistente: persistente() })
    }
    if (req.method !== 'POST') return res.status(405).json({ error: 'Método não permitido.' })

    const b = req.body || {}
    const now = Date.now()

    if (b.action === 'create') {
      const assunto = txt(b.assunto, 140), texto = txt(b.texto, 4000)
      if (!assunto || !texto) return res.status(400).json({ error: 'Preencha assunto e mensagem.' })
      const t = {
        id: id(), assunto, categoria: CATS.includes(b.categoria) ? b.categoria : CATS[0], status: 'aberto',
        email: u.email, nome: u.nome, criadoEm: now, atualizadoEm: now, ultimaMsgPor: 'cliente',
        msgs: [{ de: 'cliente', autor: u.nome || u.email, texto, em: now }],
      }
      all.push(t); await setJSON(KEY, all)
      return res.status(200).json({ ticket: t })
    }

    const t = all.find((x) => x.id === b.id)
    if (!t || !mine(t)) return res.status(404).json({ error: 'Chamado não encontrado.' })

    if (b.action === 'msg') {
      const texto = txt(b.texto, 4000)
      if (!texto) return res.status(400).json({ error: 'Escreva a mensagem.' })
      const suporte = u.master && t.email !== u.email
      t.msgs.push({ de: suporte ? 'suporte' : 'cliente', autor: suporte ? 'Suporte VÉRTICE' : u.nome || u.email, texto, em: now })
      t.ultimaMsgPor = suporte ? 'suporte' : 'cliente'
      t.atualizadoEm = now
      if (suporte && t.status === 'aberto') t.status = 'andamento'
      if (!suporte && t.status === 'resolvido') t.status = 'aberto' // cliente respondeu: reabre
    } else if (b.action === 'status') {
      if (!u.master) return res.status(403).json({ error: 'Sem permissão.' })
      if (!STATUS.includes(b.status)) return res.status(400).json({ error: 'Status inválido.' })
      t.status = b.status; t.atualizadoEm = now
    } else if (b.action === 'delete') {
      if (!u.master) return res.status(403).json({ error: 'Sem permissão.' })
      await setJSON(KEY, all.filter((x) => x.id !== t.id))
      return res.status(200).json({ ok: true })
    } else {
      return res.status(400).json({ error: 'Ação inválida.' })
    }
    await setJSON(KEY, all)
    return res.status(200).json({ ticket: t })
  } catch (e) {
    return res.status(500).json({ error: 'Não foi possível acessar os chamados agora.' })
  }
}
