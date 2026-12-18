import { useEffect, useRef, useState } from 'react'
import { Search } from 'lucide-react'
import { useStore } from '../store'
import { CHANNEL_NAMES } from '../data/defaults'
import { cx, hhmm } from '../lib/utils'

const QUICK = [['Saudação', 'Olá! Como posso ajudar você hoje?'], ['Proposta', 'Acabei de enviar a proposta comercial no seu e-mail!'], ['Agendar', 'Prefere agendar amanhã às 10h ou às 15h?']]

export default function Conversations() {
  const { state, update, toast } = useStore()
  const [q, setQ] = useState('')
  const [ch, setCh] = useState('all')
  const [activeId, setActiveId] = useState(state.conversations[0]?.id)
  const [reply, setReply] = useState('')
  const box = useRef(null)

  const list = state.conversations.filter((c) => (ch === 'all' || c.channel === ch) && (c.name + c.company).toLowerCase().includes(q.toLowerCase()))
  const c = state.conversations.find((x) => x.id === activeId) || state.conversations[0]
  const edit = (fn) => update((s) => fn(s.conversations.find((x) => x.id === c.id)))

  useEffect(() => { if (box.current) box.current.scrollTop = box.current.scrollHeight }, [c?.messages.length, c?.id])

  const open = (id) => { setActiveId(id); update((s) => { s.conversations.find((x) => x.id === id).unread = 0 }) }
  const send = (e) => {
    e.preventDefault()
    const t = reply.trim(); if (!t) return
    edit((x) => x.messages.push({ from: 'ai', sender: x.status === 'Humano' ? 'Você' : x.agent, text: t, time: hhmm() }))
    setReply('')
  }
  const handoff = () => { const next = c.status === 'Humano' ? 'IA Atendendo' : 'Humano'; edit((x) => { x.status = next }); toast(`Status alterado para ${next}`) }

  if (!c) return <p className="text-sm text-muted">Nenhuma conversa.</p>

  return (
    <div className="card overflow-hidden grid grid-cols-1 lg:grid-cols-12 min-h-[650px]">
      <div className="lg:col-span-4 xl:col-span-3 border-b lg:border-b-0 lg:border-r border-line dark:border-dk-line flex flex-col">
        <div className="p-3.5 border-b border-line dark:border-dk-line space-y-2.5">
          <div className="relative"><Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar conversa..." className="field pl-9 py-2 text-xs" /></div>
          <div className="flex flex-wrap gap-1">
            {['all', ...CHANNEL_NAMES].map((k) => (
              <button key={k} onClick={() => setCh(k)} className={cx('leaf-xs px-2 py-1 text-[10px] font-semibold', ch === k ? 'bg-brand text-white' : 'bg-page dark:bg-dk-soft text-muted hover:text-brand')}>{k === 'all' ? 'Todos' : k}</button>
            ))}
          </div>
        </div>
        <div className="flex-1 overflow-y-auto divide-y divide-line dark:divide-dk-line max-h-[560px]">
          {list.map((x) => (
            <button key={x.id} onClick={() => open(x.id)} className={cx('w-full p-3.5 text-left transition-colors', x.id === c.id ? 'bg-brand-soft dark:bg-brand/15' : 'hover:bg-page dark:hover:bg-dk-soft')}>
              <div className="flex justify-between items-center gap-2"><span className="text-sm font-semibold truncate">{x.name}</span>{x.unread > 0 && <span className="badge bg-brand text-white">{x.unread}</span>}</div>
              <p className="text-[11px] text-muted mt-0.5">{x.channel} · {x.status}</p>
            </button>
          ))}
        </div>
      </div>

      <div className="lg:col-span-5 xl:col-span-6 flex flex-col border-b lg:border-b-0 lg:border-r border-line dark:border-dk-line">
        <div className="p-4 border-b border-line dark:border-dk-line flex flex-wrap items-center justify-between gap-2 bg-page/60 dark:bg-dk-soft/40">
          <div><p className="text-sm font-semibold">{c.name} <span className="text-xs font-normal text-muted">({c.company})</span></p><p className={cx('text-[11px]', c.status === 'Humano' ? 'text-brand' : 'text-ok')}>{c.status} · Agente: {c.agent}</p></div>
          <button onClick={handoff} className="btn-ghost py-1.5 px-3 text-[10px] border-brand text-brand">{c.status === 'Humano' ? 'Devolver para IA' : 'Assumir conversa'}</button>
        </div>
        <div ref={box} className="flex-1 overflow-y-auto p-4 space-y-3 max-h-[460px]">
          {c.messages.map((m, i) => (
            <div key={i} className={cx('flex', m.from === 'lead' ? 'justify-start' : 'justify-end')}>
              <div className={cx('leaf-md max-w-[78%] p-3 text-sm', m.from === 'lead' ? 'bg-page dark:bg-dk-soft' : 'bg-brand text-white')}>
                <p>{m.text}</p><p className="text-[10px] opacity-75 mt-1">{m.sender || c.name} · {m.time}</p>
              </div>
            </div>
          ))}
        </div>
        <div className="p-3 border-t border-line dark:border-dk-line bg-page/60 dark:bg-dk-soft/40 space-y-2">
          <div className="flex flex-wrap gap-1.5">
            {QUICK.map(([l, t]) => <button key={l} onClick={() => setReply(t)} className="chip bg-card dark:bg-dk-card border border-line dark:border-dk-line hover:border-brand hover:text-brand">{l}</button>)}
          </div>
          <form onSubmit={send} className="flex gap-2">
            <input value={reply} onChange={(e) => setReply(e.target.value)} placeholder="Digite sua resposta..." className="field" />
            <button className="btn-primary">Enviar</button>
          </form>
        </div>
      </div>

      <div className="lg:col-span-3 p-4 space-y-4 overflow-y-auto max-h-[650px]">
        <h4 className="title">Ficha do lead</h4>
        <div className="space-y-3 text-sm">
          <p><span className="label !mb-0.5">Telefone</span>{c.phone}</p>
          <p><span className="label !mb-0.5">E-mail</span><span className="break-all">{c.email}</span></p>
          <p><span className="label !mb-0.5">Canal</span>{c.channel}</p>
          <div>
            <span className="label !mb-1">Score IA</span>
            <div className="flex items-center gap-2"><div className="flex-1 h-2 bg-line dark:bg-dk-line rounded-full overflow-hidden"><div className="h-full bg-ok" style={{ width: `${c.score}%` }} /></div><span className="font-semibold text-ok tabular-nums text-xs">{c.score}/100</span></div>
          </div>
        </div>
        <div><label className="label">Notas</label><textarea rows={5} value={c.notes} onChange={(e) => { const v = e.target.value; edit((x) => { x.notes = v }) }} className="field text-xs" /></div>
      </div>
    </div>
  )
}
