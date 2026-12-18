import { useState } from 'react'
import { Plus, Trash2 } from 'lucide-react'
import { useStore } from '../store'
import { Modal, PageHead, Select } from '../components/ui'
import { STAGES } from '../data/defaults'
import { addLog, brl, cx, uid } from '../lib/utils'

export default function Crm() {
  const { state, update, toast } = useStore()
  const [over, setOver] = useState(null)
  const [modal, setModal] = useState(false)
  const [f, setF] = useState({ client: '', company: '', value: '', agent: '' })

  const open = state.deals.filter((d) => d.stage !== 'Fechado Ganho')
  const pipe = open.reduce((s, d) => s + d.value, 0)
  const won = state.deals.filter((d) => d.stage === 'Fechado Ganho').reduce((s, d) => s + d.value, 0)
  const avg = state.deals.length ? Math.round(state.deals.reduce((s, d) => s + d.value, 0) / state.deals.length) : 0

  const move = (id, stage) => {
    const d = state.deals.find((x) => x.id === id)
    if (!d || d.stage === stage) return
    update((s) => { s.deals.find((x) => x.id === id).stage = stage; addLog(s, d.agent, 'CRM', `${d.client} movido para ${stage}`) })
    toast(`${d.client} movido para ${stage}`)
  }
  const del = (d) => { if (confirm(`Excluir a oportunidade de ${d.client}?`)) update((s) => { s.deals = s.deals.filter((x) => x.id !== d.id) }) }
  const save = (e) => {
    e.preventDefault()
    update((s) => s.deals.push({ id: uid('d'), client: f.client.trim(), company: f.company.trim(), value: Number(f.value), stage: STAGES[0], agent: f.agent || s.agents[0]?.name }))
    setModal(false); setF({ client: '', company: '', value: '', agent: '' }); toast('Oportunidade criada!', 'success')
  }

  return (
    <div className="space-y-5">
      <PageHead title="Gestão Comercial" desc="Arraste os cards ou use as setas para avançar no funil.">
        <button onClick={() => setModal(true)} className="btn-primary"><Plus size={16} />Nova oportunidade</button>
      </PageHead>

      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        {[['Em aberto no pipeline', brl(pipe)], ['Fechado ganho', brl(won), 'text-ok'], ['Ticket médio', brl(avg)], ['Oportunidades', state.deals.length, 'text-brand']].map(([l, v, c]) => (
          <div key={l} className="card p-4"><p className="label !mb-0">{l}</p><p className={cx('text-2xl font-semibold tabular-nums mt-1', c)}>{v}</p></div>
        ))}
      </div>

      <div className="flex gap-4 overflow-x-auto pb-4 items-start">
        {STAGES.map((st, si) => {
          const deals = state.deals.filter((d) => d.stage === st)
          const sum = deals.reduce((s, d) => s + d.value, 0)
          return (
            <div key={st}
              onDragOver={(e) => { e.preventDefault(); setOver(st) }} onDragLeave={() => setOver(null)}
              onDrop={(e) => { e.preventDefault(); setOver(null); move(e.dataTransfer.getData('text/plain'), st) }}
              className={cx('card min-w-[260px] flex-1 p-3 space-y-3 transition-colors', over === st && '!border-brand !bg-brand-soft dark:!bg-brand/10')}>
              <div className="flex justify-between items-center px-1">
                <div><span className="title text-[11px]">{st}</span><p className="text-[11px] text-muted tabular-nums">{brl(sum)}</p></div>
                <span className="badge bg-brand-soft text-brand dark:bg-brand/20">{deals.length}</span>
              </div>
              <div className="space-y-2.5 min-h-[40px]">
                {deals.map((d) => (
                  <div key={d.id} draggable onDragStart={(e) => e.dataTransfer.setData('text/plain', d.id)}
                    className="leaf-md group p-3.5 bg-page dark:bg-dk-soft border border-line dark:border-dk-line cursor-grab active:cursor-grabbing space-y-1.5 hover:border-brand/50">
                    <div className="flex justify-between gap-2"><p className="text-sm font-semibold">{d.client}</p><button onClick={() => del(d)} className="opacity-0 group-hover:opacity-100 text-muted hover:text-bad"><Trash2 size={14} /></button></div>
                    <p className="text-[11px] text-muted">{d.company} · {d.agent}</p>
                    <p className="text-sm font-semibold text-ok tabular-nums">{brl(d.value)}</p>
                    <div className="flex justify-between pt-1">
                      {si > 0 ? <button onClick={() => move(d.id, STAGES[si - 1])} className="text-[10px] font-semibold uppercase tracking-wider text-muted hover:text-brand">‹ Voltar</button> : <span />}
                      {si < STAGES.length - 1 && <button onClick={() => move(d.id, STAGES[si + 1])} className="text-[10px] font-semibold uppercase tracking-wider text-brand">Avançar ›</button>}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )
        })}
      </div>

      <Modal open={modal} onClose={() => setModal(false)} title="Nova oportunidade">
        <form onSubmit={save} className="space-y-3">
          <div><label className="label">Cliente</label><input required value={f.client} onChange={(e) => setF({ ...f, client: e.target.value })} className="field" /></div>
          <div><label className="label">Empresa</label><input required value={f.company} onChange={(e) => setF({ ...f, company: e.target.value })} className="field" /></div>
          <div><label className="label">Valor (R$)</label><input required type="number" min="0" value={f.value} onChange={(e) => setF({ ...f, value: e.target.value })} className="field tabular-nums" /></div>
          <div><label className="label">Agente responsável</label><Select value={f.agent || state.agents[0]?.name} options={state.agents.map((a) => a.name)} onChange={(v) => setF({ ...f, agent: v })} /></div>
          <div className="flex justify-end gap-2 pt-2"><button type="button" onClick={() => setModal(false)} className="btn-ghost">Cancelar</button><button className="btn-primary">Salvar</button></div>
        </form>
      </Modal>
    </div>
  )
}
