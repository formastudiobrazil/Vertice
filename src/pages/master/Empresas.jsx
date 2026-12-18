import { useState } from 'react'
import { Ban, LogIn, Plus, Search, Unlock } from 'lucide-react'
import { useStore } from '../../store'
import { Modal, PageHead, Select } from '../../components/ui'
import { CICLOS, precoCiclo } from '../../data/defaults'
import { addLog, brl, cx, uid } from '../../lib/utils'

export const T_ST = { ativa: ['Ativa', 'bg-ok/10 text-ok'], trial: ['Trial', 'bg-brand-soft text-[#B84A00] dark:bg-brand/15 dark:text-brand'], atraso: ['Em atraso', 'bg-warn/10 text-warn'], bloqueada: ['Bloqueada', 'bg-bad/10 text-bad'], cortesia: ['Cortesia', 'bg-line text-muted dark:bg-dk-line'] }
export const mrrDe = (t, plans) => { const p = plans.find((x) => x.id === t.plano); return t.valor || (p ? precoCiclo(p, t.ciclo).mes : 0) }

export default function Empresas() {
  const { state, update, toast } = useStore()
  const [q, setQ] = useState('')
  const [st, setSt] = useState('todas')
  const [modal, setModal] = useState(false)
  const [f, setF] = useState({ nome: '', resp: '', email: '', plano: 'start', ciclo: 'mensal', status: 'trial' })
  const list = state.tenants.filter((t) => (st === 'todas' || t.status === st) && `${t.nome} ${t.resp} ${t.email}`.toLowerCase().includes(q.toLowerCase()))
  const planOpts = state.plans.map((p) => ({ value: p.id, label: p.nome }))

  const setStatus = (t, status) => { update((s) => { s.tenants.find((x) => x.id === t.id).status = status; addLog(s, 'Master', 'Config', `${t.nome}: ${T_ST[status][0].toLowerCase()}`) }); toast(`${t.nome}: ${T_ST[status][0].toLowerCase()}`) }
  const criar = (e) => {
    e.preventDefault()
    update((s) => { s.tenants.unshift({ id: uid('t'), ...f, desde: new Date().toLocaleDateString('pt-BR', { month: '2-digit', year: 'numeric' }), usuarios: 1, conversas: 0 }); addLog(s, 'Master', 'Config', `Empresa ${f.nome} criada`) })
    toast(`Empresa ${f.nome} criada. Convite enviado para ${f.email}.`, 'success'); setModal(false); setF({ nome: '', resp: '', email: '', plano: 'start', ciclo: 'mensal', status: 'trial' })
  }

  return (
    <div className="space-y-5">
      <PageHead title="Empresas" desc="Contas clientes do VÉRTICE: planos, status e acesso.">
        <button onClick={() => setModal(true)} className="btn-primary"><Plus size={16} />Nova empresa</button>
      </PageHead>
      <div className="card p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="relative flex-1 min-w-[220px]"><Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar empresa, responsável ou e-mail..." className="field pl-10" /></div>
        <div className="flex flex-wrap gap-1.5">
          {[['todas', 'Todas'], ...Object.entries(T_ST).map(([k, v]) => [k, v[0]])].map(([k, l]) => (
            <button key={k} onClick={() => setSt(k)} className={cx('leaf-sm px-3 py-2 text-xs font-semibold', st === k ? 'bg-brand text-white' : 'bg-page dark:bg-dk-soft text-muted hover:text-brand')}>{l} <span className="opacity-70">{k === 'todas' ? state.tenants.length : state.tenants.filter((t) => t.status === k).length}</span></button>
          ))}
        </div>
      </div>
      <div className="card overflow-hidden"><div className="overflow-x-auto">
        <table className="w-full text-left text-sm min-w-[860px]">
          <thead className="bg-page dark:bg-dk-soft text-muted uppercase text-[10px] tracking-wider font-semibold"><tr>{['Empresa', 'Plano', 'Status', 'MRR', 'Uso', 'Desde', ''].map((h) => <th key={h} className="px-5 py-3">{h}</th>)}</tr></thead>
          <tbody className="divide-y divide-line dark:divide-dk-line">
            {list.map((t) => (
              <tr key={t.id} className="hover:bg-page/60 dark:hover:bg-dk-soft/40">
                <td className="px-5 py-3"><p className="font-medium">{t.nome}</p><p className="text-[11px] text-muted">{t.resp} · {t.email}</p></td>
                <td className="px-5 py-3"><p>{state.plans.find((p) => p.id === t.plano)?.nome}</p><p className="text-[11px] text-muted">{CICLOS[t.ciclo]?.[0]}</p></td>
                <td className="px-5 py-3"><span className={cx('chip', T_ST[t.status][1])}>{T_ST[t.status][0]}</span></td>
                <td className="px-5 py-3 tabular-nums whitespace-nowrap">{['ativa', 'atraso'].includes(t.status) ? brl(mrrDe(t, state.plans)) : '-'}</td>
                <td className="px-5 py-3 text-xs text-muted tabular-nums">{t.usuarios} usuário{t.usuarios === 1 ? '' : 's'} · {t.conversas.toLocaleString('pt-BR')} conversas</td>
                <td className="px-5 py-3 text-xs text-muted">{t.desde}</td>
                <td className="px-5 py-3 text-right whitespace-nowrap">
                  <button onClick={() => toast(`Entrando na conta de ${t.nome} como equipe FormaStudio (disponível com o banco de dados).`)} className="ghost text-[11px] mr-1.5"><LogIn size={12} />Entrar</button>
                  {t.status === 'bloqueada'
                    ? <button onClick={() => setStatus(t, 'ativa')} className="ghost text-[11px]"><Unlock size={12} />Desbloquear</button>
                    : <button onClick={() => confirm(`Bloquear ${t.nome}? Os agentes param e ninguém da empresa entra.`) && setStatus(t, 'bloqueada')} className="ghost text-[11px] hover:!text-bad hover:!border-bad"><Ban size={12} />Bloquear</button>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {!list.length && <p className="p-8 text-center text-sm text-muted">Nenhuma empresa encontrada.</p>}
      </div></div>

      <Modal open={modal} onClose={() => setModal(false)} title="Nova empresa">
        <form onSubmit={criar} className="space-y-3">
          <div><label className="label">Empresa</label><input required value={f.nome} onChange={(e) => setF({ ...f, nome: e.target.value })} className="field" /></div>
          <div className="grid grid-cols-2 gap-3">
            <div><label className="label">Responsável</label><input required value={f.resp} onChange={(e) => setF({ ...f, resp: e.target.value })} className="field" /></div>
            <div><label className="label">E-mail do admin</label><input required type="email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} className="field" /></div>
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div><label className="label">Plano</label><Select value={f.plano} options={planOpts} onChange={(v) => setF({ ...f, plano: v })} /></div>
            <div><label className="label">Ciclo</label><Select value={f.ciclo} options={Object.entries(CICLOS).map(([v, [label]]) => ({ value: v, label }))} onChange={(v) => setF({ ...f, ciclo: v })} /></div>
            <div><label className="label">Início</label><Select value={f.status} options={[{ value: 'trial', label: 'Trial' }, { value: 'ativa', label: 'Pagante' }, { value: 'cortesia', label: 'Cortesia' }]} onChange={(v) => setF({ ...f, status: v })} /></div>
          </div>
          <div className="flex justify-end gap-2 pt-1"><button type="button" onClick={() => setModal(false)} className="btn-ghost">Cancelar</button><button className="btn-primary">Criar e convidar</button></div>
        </form>
      </Modal>
    </div>
  )
}
