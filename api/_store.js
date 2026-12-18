// Armazenamento compartilhado (chamados etc.).
// Produção: Upstash Redis pela Vercel (Storage > Upstash Redis > Connect).
// Ele cria KV_REST_API_URL e KV_REST_API_TOKEN (ou UPSTASH_REDIS_REST_URL / _TOKEN).
// Sem isso configurado, usa memória da função: serve só para teste e pode zerar.
const URL = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL
const TOKEN = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN
const mem = globalThis.__verticeMem || (globalThis.__verticeMem = new Map())

export const persistente = () => !!(URL && TOKEN)

async function redis(cmd) {
  const r = await fetch(URL, { method: 'POST', headers: { Authorization: `Bearer ${TOKEN}`, 'Content-Type': 'application/json' }, body: JSON.stringify(cmd) })
  const d = await r.json()
  if (!r.ok || d.error) throw new Error(d.error || 'Falha no armazenamento')
  return d.result
}

export async function getJSON(key, fallback) {
  if (!persistente()) return mem.has(key) ? structuredClone(mem.get(key)) : fallback
  const v = await redis(['GET', key])
  return v ? JSON.parse(v) : fallback
}

export async function setJSON(key, value) {
  if (!persistente()) { mem.set(key, structuredClone(value)); return }
  await redis(['SET', key, JSON.stringify(value)])
}
