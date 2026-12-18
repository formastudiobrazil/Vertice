export const cx = (...a) => a.filter(Boolean).join(' ')
export const brl = (v) => { const n = Number(v || 0); return 'R$ ' + n.toLocaleString('pt-BR', { minimumFractionDigits: Number.isInteger(n) ? 0 : 2, maximumFractionDigits: 2 }) }
export const nowBR = () => new Date().toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' })
export const hhmm = () => new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
export const uid = (p) => `${p}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`

export function addLog(s, agent, type, event) {
  const d = new Date()
  const ts = `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')} ${hhmm()}`
  s.logs.unshift({ ts, agent, type, event, latency: `${120 + Math.floor(Math.random() * 300)} ms`, tokens: 80 + Math.floor(Math.random() * 220) })
  s.logs = s.logs.slice(0, 200)
}

export function exportLogsCSV(logs) {
  const esc = (v) => `"${String(v).replace(/"/g, '""')}"`
  const csv = ['Timestamp;Agente;Tipo;Evento;Latencia;Tokens', ...logs.map((l) => [l.ts, l.agent, l.type, l.event, l.latency, l.tokens].map(esc).join(';'))].join('\n')
  const url = URL.createObjectURL(new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8' }))
  const a = Object.assign(document.createElement('a'), { href: url, download: 'vertice-logs.csv' })
  a.click()
  URL.revokeObjectURL(url)
}
