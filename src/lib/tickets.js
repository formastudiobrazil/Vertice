import { getToken } from '../auth'

export const CATS = ['Dúvida', 'Problema técnico', 'Agentes de IA', 'Canais e integrações', 'Cobrança e plano', 'Sugestão']
export const ST = {
  aberto: ['Aberto', 'bg-brand-soft text-[#B84A00] dark:bg-brand/15 dark:text-brand'],
  andamento: ['Em andamento', 'bg-warn/10 text-warn'],
  resolvido: ['Resolvido', 'bg-ok/10 text-ok'],
}
export const when = (ms) => new Date(ms).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })

// Em "npm run dev" não existe /api: simula no navegador para testar as telas.
const DEV = import.meta.env.DEV
const LK = 'vertice_dev_tickets'
const devAll = () => { try { return JSON.parse(localStorage.getItem(LK)) || [] } catch { return [] } }
const devSave = (a) => localStorage.setItem(LK, JSON.stringify(a))
function devApi(method, body) {
  const me = (() => { try { return JSON.parse(localStorage.getItem('vertice_token_dev')) } catch { return {} } })() || {}
  const all = devAll(), now = Date.now()
  if (method === 'GET') return { tickets: all.sort((a, b) => b.atualizadoEm - a.atualizadoEm), persistente: false }
  if (body.action === 'create') {
    const t = { id: now.toString(36), assunto: body.assunto, categoria: body.categoria, status: 'aberto', email: me.email, nome: me.nome, criadoEm: now, atualizadoEm: now, ultimaMsgPor: 'cliente', msgs: [{ de: 'cliente', autor: me.nome, texto: body.texto, em: now }] }
    devSave([...all, t]); return { ticket: t }
  }
  const t = all.find((x) => x.id === body.id)
  if (body.action === 'msg') { const sup = body.comoSuporte; t.msgs.push({ de: sup ? 'suporte' : 'cliente', autor: sup ? 'Suporte VÉRTICE' : me.nome, texto: body.texto, em: now }); t.ultimaMsgPor = sup ? 'suporte' : 'cliente'; if (sup && t.status === 'aberto') t.status = 'andamento'; if (!sup && t.status === 'resolvido') t.status = 'aberto' }
  if (body.action === 'status') t.status = body.status
  if (body.action === 'delete') { devSave(all.filter((x) => x.id !== body.id)); return { ok: true } }
  t.atualizadoEm = now; devSave(all); return { ticket: t }
}

export async function api(method = 'GET', body) {
  if (DEV) return devApi(method, body)
  const r = await fetch('/api/tickets', {
    method,
    headers: { Authorization: `Bearer ${getToken()}`, ...(body ? { 'Content-Type': 'application/json' } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  })
  const d = await r.json().catch(() => ({}))
  if (!r.ok) throw new Error(d.error || 'Erro ao falar com o servidor.')
  return d
}
