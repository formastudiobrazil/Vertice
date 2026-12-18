import { useRef, useState } from 'react'
import { Plus, Search, ArrowLeft, Save, Trash2, X } from 'lucide-react'
import { useStore } from '../store'
import { Avatar, Modal, PageHead, Select, Toggle } from '../components/ui'
import { COLORS, LANGS, MODELS, PROMPT_TEMPLATES, PROMPT_VARS, RAG_CATS, TONES } from '../data/defaults'
import { addLog, cx, nowBR, uid } from '../lib/utils'

export default function Agents() {
  const [openId, setOpenId] = useState(null)
  return openId ? <Studio key={openId} agentId={openId} onBack={() => setOpenId(null)} /> : <AgentList onOpen={setOpenId} />
}

function AgentList({ onOpen }) {
  const { state, update, toast } = useStore()
  const [q, setQ] = useState('')
  const [filter, setFilter] = useState('all')
  const [modal, setModal] = useState(false)
  const [form, setForm] = useState({ name: '', role: '', model: MODELS[0] })

  const list = state.agents.filter((a) => (filter === 'all' || a.status === filter) && [a.name, a.role, a.model].join(' ').toLowerCase().includes(q.toLowerCase()))

  const toggle = (a) => {
    update((s) => { const x = s.agents.find((y) => y.id === a.id); x.status = x.status === 'active' ? 'paused' : 'active' })
    toast(`${a.name} agora está ${a.status === 'active' ? 'Pausado' : 'Ativo'}`)
  }
  const create = (e) => {
    e.preventDefault()
    const id = uid('ag')
    const prompt = PROMPT_TEMPLATES.sdr.text
    update((s) => s.agents.unshift({
      id, name: form.name.trim(), role: form.role.trim(), model: form.model, status: 'active', temperature: 0.4, maxTokens: 1024, topP: 0.9, lang: LANGS[0], tone: TONES[0], color: COLORS[0],
      convs: 0, convRate: 0, avgTime: '8 s', systemPrompt: prompt, versions: [{ date: nowBR(), prompt }], ragDocs: [], tools: structuredClone(s.agents[0]?.tools || []).map((t) => ({ ...t })),
      guardrails: { forbidden: [], fallback: 'Vou confirmar com nossa equipe.', maxAttempts: 2, hours: '24/7', keywords: 'gerente, cancelar' },
    }))
    toast(`Agente ${form.name} criado!`, 'success')
    setModal(false); setForm({ name: '', role: '', model: MODELS[0] })
    onOpen(id)
  }

  return (
    <div className="space-y-6">
      <PageHead title="Hub de Agentes" desc="Gerencie seus agentes de IA e abra o Studio para editar instruções, RAG, tools e guardrails.">
        <button onClick={() => setModal(true)} className="btn-primary"><Plus size={16} />Novo agente</button>
      </PageHead>

      <div className="card p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="relative flex-1 min-w-[220px]">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar agente por nome, função ou modelo..." className="field pl-10" />
        </div>
        <div className="flex gap-1.5">
          {[['all', 'Todos'], ['active', 'Ativo'], ['paused', 'Pausado']].map(([k, l]) => (
            <button key={k} onClick={() => setFilter(k)} className={cx('leaf-sm px-3.5 py-2 text-xs font-semibold', filter === k ? 'bg-brand text-white' : 'bg-page dark:bg-dk-soft text-muted hover:text-brand')}>{l}</button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {list.map((a) => (
          <div key={a.id} className="card p-6 space-y-4 hover:border-brand/50 transition-colors">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <Avatar name={a.name} color={a.color} size="w-12 h-12 text-lg" />
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <h3 className="font-semibold">{a.name}</h3>
                    <span className={cx('badge', a.status === 'active' ? 'bg-ok/10 text-ok' : 'bg-bad/10 text-bad')}>{a.status === 'active' ? 'Ativo' : 'Pausado'}</span>
                  </div>
                  <p className="text-xs text-muted truncate">{a.role} · {a.model}</p>
                </div>
              </div>
              <button onClick={() => toggle(a)} className="btn-ghost py-1.5 px-3 text-[10px]">{a.status === 'active' ? 'Pausar' : 'Ativar'}</button>
            </div>
            <div className="leaf-md grid grid-cols-3 gap-2 p-3 bg-page dark:bg-dk-soft text-xs tabular-nums">
              <div><span className="text-muted block text-[10px] uppercase tracking-wider">Conversões</span><span className="font-semibold text-ok">{a.convRate}%</span></div>
              <div><span className="text-muted block text-[10px] uppercase tracking-wider">Tempo médio</span><span className="font-semibold">{a.avgTime}</span></div>
              <div><span className="text-muted block text-[10px] uppercase tracking-wider">Conversas</span><span className="font-semibold">{a.convs}</span></div>
            </div>
            <button onClick={() => onOpen(a.id)} className="btn-soft w-full">Configurar Studio</button>
          </div>
        ))}
        {!list.length && <p className="text-sm text-muted">Nenhum agente encontrado.</p>}
      </div>

      <Modal open={modal} onClose={() => setModal(false)} title="Criar novo agente">
        <form onSubmit={create} className="space-y-3">
          <div><label className="label">Nome</label><input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Ex.: Beatriz" className="field" /></div>
          <div><label className="label">Função</label><input required value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} placeholder="Ex.: SDR Outbound" className="field" /></div>
          <div><label className="label">Modelo de IA</label><Select value={form.model} options={MODELS} onChange={(v) => setForm({ ...form, model: v })} /></div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setModal(false)} className="btn-ghost">Cancelar</button>
            <button className="btn-primary">Criar e abrir Studio</button>
          </div>
        </form>
      </Modal>
    </div>
  )
}

const SUBTABS = [['identity', 'Identidade & Modelo'], ['prompt', 'Instruções'], ['rag', 'Base de Conhecimento'], ['tools', 'Ferramentas'], ['guardrails', 'Guardrails & Regras'], ['playground', 'Playground']]

function Studio({ agentId, onBack }) {
  const { state, update, toast } = useStore()
  const original = state.agents.find((a) => a.id === agentId)
  const [d, setD] = useState(() => structuredClone(original))
  const [sub, setSub] = useState('identity')
  if (!original) return null
  const dirty = JSON.stringify(d) !== JSON.stringify(original)
  const set = (fn) => setD((p) => { const n = structuredClone(p); fn(n); return n })

  const save = (draft = d) => {
    update((s) => { s.agents[s.agents.findIndex((a) => a.id === agentId)] = draft; addLog(s, draft.name, 'Config', 'Configuração do agente atualizada no Studio') })
    toast(`Alterações de ${draft.name} salvas!`, 'success')
  }
  const back = () => { if (!dirty || confirm('Há alterações não salvas. Sair mesmo assim?')) onBack() }

  return (
    <div className="space-y-5">
      <div className="card p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4 sticky top-[61px] z-10">
        <div className="flex items-center gap-3">
          <button onClick={back} className="btn-ghost px-3 py-2"><ArrowLeft size={16} />Voltar</button>
          <Avatar name={d.name} color={d.color} size="w-10 h-10" />
          <div>
            <div className="flex items-center gap-2">
              <h2 className="font-semibold">{d.name || 'Sem nome'}</h2>
              {dirty && <span className="badge bg-brand-soft text-brand border border-brand-border">Não salvo</span>}
            </div>
            <p className="text-xs text-muted">{d.role}</p>
          </div>
        </div>
        <div className="flex items-center gap-2.5">
          <button onClick={() => set((n) => { n.status = n.status === 'active' ? 'paused' : 'active' })}
            className={cx('btn py-2 border', d.status === 'active' ? 'border-ok bg-ok/10 text-ok' : 'border-bad bg-bad/10 text-bad')}>
            Status: {d.status === 'active' ? 'Ativo' : 'Pausado'}
          </button>
          <button onClick={() => save()} disabled={!dirty} className="btn-primary py-2"><Save size={15} />Salvar</button>
        </div>
      </div>

      <div className="card overflow-hidden">
        <div className="flex overflow-x-auto border-b border-line dark:border-dk-line px-3 sm:px-5 gap-1">
          {SUBTABS.map(([k, l], i) => (
            <button key={k} onClick={() => setSub(k)} className={cx('px-3.5 py-3.5 text-xs whitespace-nowrap uppercase tracking-[0.06em] border-b-2 -mb-px flex items-center gap-1.5', sub === k ? 'border-brand text-brand font-semibold' : 'border-transparent text-muted hover:text-ink dark:hover:text-dk-text')}>
              {k === 'playground' && <span className="w-2 h-2 rounded-full bg-ok" />}{i + 1}. {l}
            </button>
          ))}
        </div>
        <div className="p-5 sm:p-6 anim-in" key={sub}>
          {sub === 'identity' && <Identity d={d} set={set} />}
          {sub === 'prompt' && <PromptEditor d={d} set={set} onSaveVersion={() => {
            const n = structuredClone(d); n.versions.unshift({ date: nowBR(), prompt: n.systemPrompt }); setD(n); save(n)
          }} toast={toast} />}
          {sub === 'rag' && <Rag d={d} set={set} />}
          {sub === 'tools' && <Tools d={d} set={set} />}
          {sub === 'guardrails' && <Guardrails d={d} set={set} />}
          {sub === 'playground' && <Playground d={d} />}
        </div>
      </div>
    </div>
  )
}

function Identity({ d, set }) {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div><label className="label">Nome</label><input value={d.name} onChange={(e) => set((n) => { n.name = e.target.value })} className="field" /></div>
        <div><label className="label">Função / Cargo</label><input value={d.role} onChange={(e) => set((n) => { n.role = e.target.value })} className="field" /></div>
        <div><label className="label">Modelo de IA</label><Select value={d.model} options={MODELS} onChange={(v) => set((n) => { n.model = v })} /></div>
        <div><label className="label">Tom de voz</label><Select value={d.tone} options={TONES} onChange={(v) => set((n) => { n.tone = v })} /></div>
        <div><label className="label">Idioma</label><Select value={d.lang} options={LANGS} onChange={(v) => set((n) => { n.lang = v })} /></div>
        <div>
          <label className="label">Cor do avatar</label>
          <div className="flex gap-2.5 pt-1">
            {COLORS.map((c) => (
              <button key={c} type="button" onClick={() => set((n) => { n.color = c })} className={cx('leaf-sm w-8 h-8 border-2 transition-transform', c === d.color ? 'border-ink dark:border-white scale-110' : 'border-transparent')} style={{ background: c }} />
            ))}
          </div>
        </div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5 pt-5 border-t border-line dark:border-dk-line">
        <div>
          <div className="flex justify-between label"><span>Temperatura</span><span className="text-brand tabular-nums">{d.temperature}</span></div>
          <input type="range" min="0" max="1" step="0.1" value={d.temperature} onChange={(e) => set((n) => { n.temperature = Number(e.target.value) })} className="w-full" />
        </div>
        <div><label className="label">Max tokens</label><input type="number" min="64" value={d.maxTokens} onChange={(e) => set((n) => { n.maxTokens = Number(e.target.value) })} className="field tabular-nums" /></div>
        <div>
          <div className="flex justify-between label"><span>Top-P</span><span className="text-brand tabular-nums">{d.topP}</span></div>
          <input type="range" min="0.1" max="1" step="0.05" value={d.topP} onChange={(e) => set((n) => { n.topP = Number(e.target.value) })} className="w-full" />
        </div>
      </div>
    </div>
  )
}

function PromptEditor({ d, set, onSaveVersion, toast }) {
  const ta = useRef(null)
  const insert = (v) => {
    const el = ta.current
    const s = el?.selectionStart ?? d.systemPrompt.length, e = el?.selectionEnd ?? s
    set((n) => { n.systemPrompt = n.systemPrompt.slice(0, s) + v + n.systemPrompt.slice(e) })
    requestAnimationFrame(() => { el?.focus(); el?.setSelectionRange(s + v.length, s + v.length) })
  }
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div><h3 className="title">Editor de instruções (System Prompt)</h3><p className="text-xs text-muted mt-1">Personalize comportamento, persona e regras de conversão.</p></div>
        <div className="flex flex-wrap gap-2 items-center">
          <Select className="w-64" value="" placeholder="Templates de prompt" options={Object.entries(PROMPT_TEMPLATES).map(([k, t]) => ({ value: k, label: t.label }))}
            onChange={(k) => { set((n) => { n.systemPrompt = PROMPT_TEMPLATES[k].text }); toast('Template aplicado!') }} />
          <button onClick={onSaveVersion} className="btn-primary">Salvar nova versão</button>
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="label !mb-0 mr-1">Variáveis:</span>
        {PROMPT_VARS.map((v) => <button key={v} type="button" onClick={() => insert(v)} className="chip font-mono bg-brand-soft dark:bg-brand/15 text-brand hover:bg-brand hover:text-white">{v}</button>)}
      </div>
      <div>
        <textarea ref={ta} rows={10} value={d.systemPrompt} onChange={(e) => set((n) => { n.systemPrompt = e.target.value })} className="field font-mono leading-relaxed" />
        <div className="flex justify-between text-[11px] text-muted mt-1.5 tabular-nums">
          <span>{d.systemPrompt.length} caracteres</span><span>~{Math.ceil(d.systemPrompt.length / 4)} tokens estimados</span>
        </div>
      </div>
      <div className="pt-4 border-t border-line dark:border-dk-line">
        <h4 className="title text-[11px] text-muted mb-3">Histórico de versões</h4>
        <div className="space-y-2 max-h-52 overflow-y-auto pr-1">
          {d.versions.map((v, i) => (
            <div key={i} className="leaf-md p-3 bg-page dark:bg-dk-soft border border-line dark:border-dk-line flex items-center justify-between gap-2 text-xs">
              <div className="min-w-0"><p className="font-semibold">{v.date} {i === 0 && <span className="text-ok">(atual)</span>}</p><p className="text-[11px] text-muted truncate">{v.prompt}</p></div>
              {i > 0 && <button onClick={() => { set((n) => { n.systemPrompt = v.prompt }); toast('Versão restaurada no editor') }} className="btn-ghost py-1 px-2.5 text-[10px]">Restaurar</button>}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

function Rag({ d, set }) {
  const [f, setF] = useState({ title: '', cat: RAG_CATS[0], content: '' })
  const add = (e) => { e.preventDefault(); set((n) => { n.ragDocs.unshift({ id: uid('r'), ...f }) }); setF({ title: '', cat: RAG_CATS[0], content: '' }) }
  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div className="lg:col-span-2 space-y-3">
        <h3 className="title">Documentos & FAQs do agente</h3>
        {d.ragDocs.length ? d.ragDocs.map((doc) => (
          <div key={doc.id} className="leaf-md p-4 bg-page dark:bg-dk-soft border border-line dark:border-dk-line flex justify-between gap-3">
            <div><span className="text-sm font-semibold">{doc.title}</span> <span className="chip bg-brand-soft text-brand dark:bg-brand/15 ml-1">{doc.cat}</span><p className="text-xs text-muted mt-1.5">{doc.content}</p></div>
            <button onClick={() => set((n) => { n.ragDocs = n.ragDocs.filter((x) => x.id !== doc.id) })} className="text-muted hover:text-bad shrink-0" aria-label="Excluir"><Trash2 size={16} /></button>
          </div>
        )) : <p className="text-sm text-muted">Nenhum documento vinculado.</p>}
      </div>
      <form onSubmit={add} className="leaf p-4 space-y-3 h-fit bg-page dark:bg-dk-soft border border-line dark:border-dk-line">
        <h4 className="title text-[12px]">Novo documento / FAQ</h4>
        <input required value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} placeholder="Título (ex.: Tabela de Preços)" className="field" />
        <Select value={f.cat} options={RAG_CATS} onChange={(v) => setF({ ...f, cat: v })} />
        <textarea required rows={4} value={f.content} onChange={(e) => setF({ ...f, content: e.target.value })} placeholder="Conteúdo para consulta do RAG..." className="field" />
        <button className="btn-primary w-full">Adicionar ao RAG</button>
      </form>
    </div>
  )
}

function Tools({ d, set }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {d.tools.map((t, i) => (
        <div key={t.id} className="leaf-md p-4 bg-page dark:bg-dk-soft border border-line dark:border-dk-line space-y-2.5">
          <div className="flex justify-between items-center gap-2"><span className="text-sm font-medium">{t.name}</span><Toggle on={t.enabled} onClick={() => set((n) => { n.tools[i].enabled = !n.tools[i].enabled })} /></div>
          <input value={t.config} onChange={(e) => set((n) => { n.tools[i].config = e.target.value })} className="field py-2 text-xs font-mono" />
        </div>
      ))}
    </div>
  )
}

function Guardrails({ d, set }) {
  const [tag, setTag] = useState('')
  const g = d.guardrails
  const add = () => { if (!tag.trim()) return; set((n) => { n.guardrails.forbidden.push(tag.trim()) }); setTag('') }
  return (
    <div className="space-y-6">
      <div>
        <h3 className="title mb-3">Tópicos proibidos</h3>
        <div className="flex flex-wrap gap-2 mb-3">
          {g.forbidden.map((t, i) => (
            <span key={i} className="chip bg-bad/10 text-bad flex items-center gap-1.5">{t}<button onClick={() => set((n) => { n.guardrails.forbidden.splice(i, 1) })}><X size={12} /></button></span>
          ))}
        </div>
        <div className="flex gap-2 max-w-md">
          <input value={tag} onChange={(e) => setTag(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), add())} placeholder="Ex.: prometer lucro garantido" className="field" />
          <button type="button" onClick={add} className="btn-primary">Adicionar</button>
        </div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-5 border-t border-line dark:border-dk-line">
        <div className="md:col-span-2"><label className="label">Mensagem de fallback</label><textarea rows={2} value={g.fallback} onChange={(e) => set((n) => { n.guardrails.fallback = e.target.value })} className="field" /></div>
        <div><label className="label">Tentativas antes do handoff</label><input type="number" min="1" max="10" value={g.maxAttempts} onChange={(e) => set((n) => { n.guardrails.maxAttempts = Number(e.target.value) })} className="field tabular-nums" /></div>
        <div><label className="label">Horário de atendimento autônomo</label><input value={g.hours} onChange={(e) => set((n) => { n.guardrails.hours = e.target.value })} className="field" /></div>
        <div className="md:col-span-2"><label className="label">Palavras-chave de escalonamento imediato (separadas por vírgula)</label><input value={g.keywords} onChange={(e) => set((n) => { n.guardrails.keywords = e.target.value })} className="field" /></div>
      </div>
    </div>
  )
}

function Playground({ d }) {
  const first = { from: 'ai', text: `Oi! Sou ${d.name}. Como posso ajudar?` }
  const [msgs, setMsgs] = useState([first])
  const [inp, setInp] = useState('')
  const box = useRef(null)
  const send = (e) => {
    e.preventDefault()
    const m = inp.trim(); if (!m) return
    setInp(''); setMsgs((x) => [...x, { from: 'user', text: m }])
    setTimeout(() => {
      const low = m.toLowerCase()
      const kw = d.guardrails.keywords.split(',').map((k) => k.trim().toLowerCase()).filter(Boolean).some((k) => low.includes(k))
      const forb = d.guardrails.forbidden.some((t) => low.includes(t.toLowerCase()))
      const rag = d.ragDocs.find((r) => r.title.toLowerCase().split(/\s+/).some((w) => w.length > 3 && low.includes(w))) || (/(pre[cç]o|valor|plano|quanto)/.test(low) && d.ragDocs[0])
      let text, src
      if (kw) { text = `[HANDOFF ACIONADO] ${d.guardrails.fallback}`; src = 'Guardrail: Handoff' }
      else if (forb) { text = d.guardrails.fallback; src = 'Guardrail: tópico proibido' }
      else if (rag) { text = `Segundo nossa base: ${rag.content} Quer que eu agende uma conversa rápida?`; src = `RAG: ${rag.title}` }
      else { text = `Entendi! Seguindo minhas instruções (tom ${d.tone.toLowerCase()}), recomendo avançarmos para o agendamento. Quer ver os horários disponíveis?`; src = 'System Prompt' }
      setMsgs((x) => [...x, { from: 'ai', text, meta: `${240 + Math.floor(Math.random() * 180)} ms · ~${90 + m.length} tokens · ${src}` }])
      requestAnimationFrame(() => box.current && (box.current.scrollTop = box.current.scrollHeight))
    }, 320)
  }
  return (
    <div className="leaf border border-line dark:border-dk-line overflow-hidden flex flex-col h-[480px]">
      <div className="p-3.5 bg-page dark:bg-dk-soft border-b border-line dark:border-dk-line flex items-center justify-between">
        <span className="text-xs font-semibold flex items-center gap-2"><span className="w-2 h-2 rounded-full bg-ok" />Testando {d.name} ({d.model}) · rascunho atual</span>
        <button onClick={() => setMsgs([first])} className="text-xs font-medium text-muted hover:text-brand">Limpar conversa</button>
      </div>
      <div ref={box} className="flex-1 overflow-y-auto p-4 space-y-3 bg-card dark:bg-dk-card">
        {msgs.map((m, i) => (
          <div key={i} className={cx('flex', m.from === 'user' && 'justify-end')}>
            <div className={cx('leaf-md p-3 text-sm max-w-[80%] anim-in', m.from === 'user' ? 'bg-brand text-white' : 'bg-page dark:bg-dk-soft')}>
              <p>{m.text}</p>{m.meta && <p className="text-[10px] font-mono text-muted mt-1.5">{m.meta}</p>}
            </div>
          </div>
        ))}
      </div>
      <form onSubmit={send} className="p-3 bg-page dark:bg-dk-soft border-t border-line dark:border-dk-line flex gap-2">
        <input value={inp} onChange={(e) => setInp(e.target.value)} placeholder="Simule uma mensagem de cliente..." className="field" />
        <button className="btn-primary">Enviar</button>
      </form>
    </div>
  )
}
