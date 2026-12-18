import { useEffect, useRef, useState } from 'react'
import { Sparkles } from 'lucide-react'
import { useStore } from '../store'
import { STAGES } from '../data/defaults'
import { brl, cx } from '../lib/utils'

const SUGGESTIONS = ['Qual agente mais converteu?', 'Onde estão os gargalos do funil?', 'Sugira melhoria para o prompt da Sofia', 'Resumo executivo da semana']

// Texto com **negrito** simples
const Rich = ({ text }) => text.split(/(\*\*[^*]+\*\*)/g).map((p, i) => (p.startsWith('**') ? <strong key={i}>{p.slice(2, -2)}</strong> : p))

function answer(q, s) {
  const low = q.toLowerCase()
  const active = s.agents.filter((a) => a.status === 'active')
  const top = [...s.agents].sort((a, b) => b.convRate - a.convRate)[0]
  const openDeals = s.deals.filter((d) => d.stage !== 'Fechado Ganho')
  const pipe = openDeals.reduce((t, d) => t + d.value, 0)
  const won = s.deals.filter((d) => d.stage === 'Fechado Ganho').reduce((t, d) => t + d.value, 0)
  const named = s.agents.find((a) => low.includes(a.name.toLowerCase()))

  if (named && /(prompt|melhor|sugest)/.test(low)) {
    const tips = []
    if (!named.ragDocs.length) tips.push('vincular pelo menos um documento de preços na Base de Conhecimento')
    if (!named.tools.find((t) => t.id === 'cal')?.enabled) tips.push('ativar a ferramenta **Agendar Reunião**')
    if (named.temperature > 0.5) tips.push(`baixar a temperatura (hoje ${named.temperature}) para respostas mais consistentes`)
    tips.push('incluir um critério explícito de qualificação de orçamento na segunda pergunta')
    return `Para elevar a conversão de **${named.name}** (${named.convRate}% hoje): ${tips.join('; ')}.`
  }
  if (/(gargalo|funil|pipeline)/.test(low)) {
    const counts = STAGES.slice(0, -1).map((st) => ({ st, n: s.deals.filter((d) => d.stage === st).length, v: s.deals.filter((d) => d.stage === st).reduce((t, d) => t + d.value, 0) }))
    const worst = [...counts].sort((a, b) => b.v - a.v)[0]
    return `Funil hoje: ${counts.map((c) => `${c.st}: ${c.n}`).join(' · ')}. O maior volume parado está em **${worst.st}** (${brl(worst.v)}). Priorize follow-up nessa etapa e revise o handoff do agente responsável.`
  }
  if (/(resumo|semana|executivo)/.test(low)) {
    return `Resumo: **${active.length} agentes ativos**, ${s.conversations.length} conversas abertas, **${brl(pipe)}** em aberto no pipeline e **${brl(won)}** fechado ganho. Destaque de conversão: **${top.name} (${top.convRate}%)**. ${s.logs.filter((l) => l.type === 'Escalamento' || l.type === 'Fallback').length} eventos de escalamento/fallback no log para revisar.`
  }
  if (/(agente|convert|melhor)/.test(low)) {
    const rank = [...s.agents].sort((a, b) => b.convRate - a.convRate).map((a, i) => `${i + 1}. ${a.name} ${a.convRate}%`).join(' · ')
    return `Quem mais converteu foi **${top.name}** com **${top.convRate}%** em ${top.convs} conversas. Ranking: ${rank}.`
  }
  return `Resumo ao vivo: **${active.length} agentes ativos**, **${s.deals.length} oportunidades** e **${brl(pipe)}** em aberto no pipeline. Pergunte sobre agentes, funil, prompts ou peça um resumo executivo.`
}

export default function Copilot() {
  const { state } = useStore()
  const [msgs, setMsgs] = useState([{ from: 'ai', text: 'Olá! Sou o **Copiloto VÉRTICE**. Tenho acesso aos seus agentes, conversas e funil. Como posso ajudar agora?' }])
  const [inp, setInp] = useState('')
  const box = useRef(null)
  useEffect(() => { if (box.current) box.current.scrollTop = box.current.scrollHeight }, [msgs])

  const ask = (q) => {
    if (!q.trim()) return
    setMsgs((m) => [...m, { from: 'user', text: q }])
    setTimeout(() => setMsgs((m) => [...m, { from: 'ai', text: answer(q, state) }]), 260)
  }

  return (
    <div className="card overflow-hidden flex flex-col h-[680px] max-w-4xl mx-auto">
      <div className="p-4 sm:p-5 border-b border-line dark:border-dk-line flex items-center gap-3">
        <div className="leaf-md w-10 h-10 bg-gradient-to-br from-brand to-[#FF8A33] text-white flex items-center justify-center"><Sparkles size={20} /></div>
        <div><h2 className="title">Copiloto VÉRTICE</h2><p className="text-xs text-muted">Inteligência executiva conectada aos dados do painel</p></div>
      </div>
      <div ref={box} className="flex-1 overflow-y-auto p-5 space-y-4">
        {msgs.map((m, i) => (
          <div key={i} className={cx('flex', m.from === 'user' && 'justify-end')}>
            <div className={cx('leaf-md p-4 text-sm max-w-[85%] anim-in leading-relaxed', m.from === 'user' ? 'bg-brand text-white' : 'bg-page dark:bg-dk-soft')}><Rich text={m.text} /></div>
          </div>
        ))}
      </div>
      <div className="p-4 border-t border-line dark:border-dk-line bg-page dark:bg-dk-soft space-y-3">
        <div className="flex flex-wrap gap-2">
          {SUGGESTIONS.map((s) => <button key={s} onClick={() => ask(s)} className="chip bg-card dark:bg-dk-card border border-line dark:border-dk-line hover:border-brand hover:text-brand">{s}</button>)}
        </div>
        <form onSubmit={(e) => { e.preventDefault(); ask(inp); setInp('') }} className="flex gap-2">
          <input value={inp} onChange={(e) => setInp(e.target.value)} placeholder="Pergunte sobre seus agentes ou vendas..." className="field" />
          <button className="btn-primary">Enviar</button>
        </form>
      </div>
    </div>
  )
}
