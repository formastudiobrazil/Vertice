import { bearer, verify } from './_auth.js'
import { getJSON, setJSON } from './_store.js'

// Leads do diagnóstico gratuito.
// POST público (site): grava o diagnóstico. GET e ações de status: só master.
const KEY = 'vertice:leads'
const STATUS = ['novo', 'contato', 'proposta', 'ganho', 'perdido']
const txt = (v, n = 120) => String(v ?? '').trim().slice(0, n)
const num = (v) => { const n = Number(v); return Number.isFinite(n) && n >= 0 ? Math.round(n * 100) / 100 : 0 }
const hits = globalThis.__vtcLeadHits || (globalThis.__vtcLeadHits = new Map())

export default async function handler(req, res) {
  const b = req.body || {}

  // ---- site: novo diagnóstico ----
  if (req.method === 'POST' && !b.action) {
    const ip = String(req.headers['x-forwarded-for'] || '').split(',')[0] || 'x'
    const h = hits.get(ip) || { n: 0, at: Date.now() }
    if (Date.now() - h.at > 3600e3) { h.n = 0; h.at = Date.now() }
    if (++h.n > 20) return res.status(429).json({ error: 'Muitos envios. Tenta mais tarde.' })
    hits.set(ip, h)

    const email = txt(b.email, 160).toLowerCase()
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) || !txt(b.empresa)) return res.status(400).json({ error: 'Dados incompletos.' })
    const r = b.respostas && typeof b.respostas === 'object' ? b.respostas : {}
    const respostas = Object.fromEntries(Object.entries(r).slice(0, 30).map(([k, v]) => [txt(k, 40), txt(v, 120)]))
    const lead = {
      empresa: txt(b.empresa), nome: txt(b.nome), cargo: txt(b.cargo, 60), email, fone: txt(b.fone, 20).replace(/\D/g, ''),
      segmento: txt(b.segmento, 60), cidade: txt(b.cidade, 80),
      numeros: { leads: num(b.numeros?.leads), propostas: num(b.numeros?.propostas), vendas: num(b.numeros?.vendas), ticket: num(b.numeros?.ticket), clientes: num(b.numeros?.clientes) },
      respostas, nota: Math.min(100, num(b.nota)), nivel: txt(b.nivel, 60), parada: num(b.parada), plano: txt(b.plano, 30),
    }
    try {
      const all = await getJSON(KEY, [])
      const now = Date.now()
      // mesmo e-mail nas últimas 24 h: atualiza em vez de duplicar
      const old = all.find((x) => x.email === email && now - x.criadoEm < 864e5)
      if (old) Object.assign(old, lead, { atualizadoEm: now, vezes: (old.vezes || 1) + 1 })
      else all.unshift({ id: now.toString(36) + Math.random().toString(36).slice(2, 6), criadoEm: now, atualizadoEm: now, status: 'novo', obs: '', vezes: 1, ...lead })
      await setJSON(KEY, all.slice(0, 5000))
      return res.status(200).json({ ok: true })
    } catch {
      return res.status(500).json({ error: 'Não foi possível salvar.' })
    }
  }

  // ---- master ----
  let u
  try { u = verify(bearer(req)) } catch { return res.status(500).json({ error: 'Configuração de login ausente.' }) }
  if (!u) return res.status(401).json({ error: 'Sessão expirada. Entre de novo.' })
  if (!u.master) return res.status(403).json({ error: 'Sem permissão.' })

  try {
    const all = await getJSON(KEY, [])
    if (req.method === 'GET') return res.status(200).json({ leads: all })
    if (req.method !== 'POST') return res.status(405).json({ error: 'Método não permitido.' })
    const l = all.find((x) => x.id === b.id)
    if (!l) return res.status(404).json({ error: 'Lead não encontrado.' })
    if (b.action === 'status') { if (!STATUS.includes(b.status)) return res.status(400).json({ error: 'Status inválido.' }); l.status = b.status }
    else if (b.action === 'obs') l.obs = txt(b.obs, 2000)
    else if (b.action === 'delete') { await setJSON(KEY, all.filter((x) => x.id !== l.id)); return res.status(200).json({ ok: true }) }
    else return res.status(400).json({ error: 'Ação inválida.' })
    l.atualizadoEm = Date.now()
    await setJSON(KEY, all)
    return res.status(200).json({ lead: l })
  } catch {
    return res.status(500).json({ error: 'Não foi possível acessar os leads agora.' })
  }
}
