import { getJSON, setJSON } from './_store.js'

// Checkout VÉRTICE. Hoje simula a cobrança e registra o pedido.
// Próximo passo: criar cliente + assinatura no Asaas (com split) e devolver o Pix/boleto/link reais.
const PLANOS = { start: 289.9, growth: 489.9 }
const CICLOS = { mensal: [0, 1], semestral: [0.1, 6], anual: [0.2, 12] }
const METODOS = ['pix', 'boleto', 'cartao']
const KEY = 'vertice:pedidos'
const dg = (v) => String(v || '').replace(/\D/g, '')

function cnpjOk(c) {
  if (c.length !== 14 || /^(\d)\1+$/.test(c)) return false
  const f = (n) => { let s = 0, p = n - 7; for (let i = 0; i < n; i++) { s += +c[i] * p--; if (p < 2) p = 9 } const r = s % 11; return r < 2 ? 0 : 11 - r }
  return f(12) === +c[12] && f(13) === +c[13]
}

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Método não permitido.' })
  const b = req.body || {}
  const e = b.empresa || {}
  if (!PLANOS[b.plano] || !CICLOS[b.ciclo] || !METODOS.includes(b.metodo)) return res.status(400).json({ error: 'Plano, ciclo ou forma de pagamento inválidos.' })
  const email = String(e.email || '').trim().toLowerCase()
  if (!String(e.razao || '').trim() || !cnpjOk(dg(e.cnpj)) || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) || dg(e.fone).length < 10 || !String(e.nome || '').trim())
    return res.status(400).json({ error: 'Confere os dados da empresa.' })

  // Preço calculado no servidor (nunca confiar no valor vindo do navegador)
  const [desc, meses] = CICLOS[b.ciclo]
  const mes = Math.round(PLANOS[b.plano] * (1 - desc) * 100) / 100
  const valor = Math.round(mes * meses * 100) / 100
  const pedido = 'VTC-' + Date.now().toString(36).toUpperCase()

  try {
    const all = await getJSON(KEY, [])
    all.push({ pedido, criadoEm: Date.now(), status: 'aguardando_pagamento', plano: b.plano, ciclo: b.ciclo, metodo: b.metodo, valor,
      empresa: { razao: String(e.razao).trim().slice(0, 160), cnpj: dg(e.cnpj), cidade: String(e.cidade || '').trim().slice(0, 80), nome: String(e.nome).trim().slice(0, 120), email, fone: dg(e.fone) } })
    await setJSON(KEY, all)
    const leads = await getJSON('vertice:leads', [])
    const l = leads.find((x) => x.email === email)
    if (l) { l.checkout = { pedido, plano: b.plano, ciclo: b.ciclo, valor, em: Date.now() }; if (['novo', 'contato'].includes(l.status)) l.status = 'proposta'; l.atualizadoEm = Date.now(); await setJSON('vertice:leads', leads) }
  } catch {
    return res.status(500).json({ error: 'Não foi possível registrar o pedido agora.' })
  }

  // Simulação (beta): códigos de demonstração
  return res.status(200).json({
    pedido, valor, metodo: b.metodo, simulado: true,
    pix: `00020126580014BR.GOV.BCB.PIX0136vertice-demo-${pedido}5204000053039865802BR5907VERTICE6009SANTIAGO6304ABCD`,
    boleto: `34191.79001 01043.510047 91020.150008 8 ${String(Math.round(valor * 100)).padStart(10, '0')}`,
  })
}
