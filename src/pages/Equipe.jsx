import { useState } from 'react'
import { MailPlus, RotateCw, Trash2 } from 'lucide-react'
import { useStore } from '../store'
import { Modal, PageHead, Select } from '../components/ui'
import { ROLES } from '../data/defaults'
import { addLog, cx, uid } from '../lib/utils'

const ROLE_DESC = { admin: 'Tudo, inclusive assinatura e equipe.', vendedor: 'Conversas, CRM e Copiloto.', leitura: 'Só visualiza painéis e relatórios.' }

export default function Equipe() {
  const { state, update, toast } = useStore()
  const plan = state.plans.find((p) => p.id === state.subscription.plano)
  const [modal, setModal] = useState(false)
  const [f, setF] = useState({ email: '', role: 'vendedor' })
  const ativos = state.team.length
  const cheio = plan && ativos >= plan.usuarios

  const convidar = (e) => {
    e.preventDefault()
    const email = f.email.trim().toLowerCase()
    if (state.team.some((u) => u.email === email)) return toast('Esse e-mail já está na equipe.', 'error')
    update((s) => { s.team.push({ id: uid('u'), nome: '', email, role: f.role, status: 'convite', ultimo: '' }); addLog(s, 'Equipe', 'Config', `Convite enviado para ${email}`) })
    setModal(false); setF({ email: '', role: 'vendedor' }); toast(`Convite enviado para ${email}`, 'success')
  }
  const setRole = (id, role) => update((s) => { s.team.find((u) => u.id === id).role = role })
  const remover = (u) => { if (u.role === 'admin' && state.team.filter((x) => x.role === 'admin').length === 1) return toast('A conta precisa de pelo menos um admin.', 'error'); if (confirm(`Remover ${u.nome || u.email} da equipe?`)) update((s) => { s.team = s.team.filter((x) => x.id !== u.id) }) }

  return (
    <div className="space-y-5">
      <PageHead title="Equipe" desc="Quem da tua empresa acessa o VÉRTICE e o que cada um pode fazer.">
        <button onClick={() => setModal(true)} disabled={cheio} className="btn-primary"><MailPlus size={16} />Convidar</button>
      </PageHead>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="card p-4"><p className="label !mb-0">Usuários no plano</p><p className="text-2xl font-semibold tabular-nums mt-1">{ativos}<span className="text-muted text-base">/{plan?.usuarios >= 99 ? 'ilimitado' : plan?.usuarios}</span></p></div>
        {Object.entries(ROLES).map(([k, l]) => k !== 'leitura' && (
          <div key={k} className="card p-4"><p className="label !mb-0">{l}</p><p className="text-2xl font-semibold tabular-nums mt-1">{state.team.filter((u) => u.role === k).length}</p><p className="text-[11px] text-muted mt-1">{ROLE_DESC[k]}</p></div>
        ))}
      </div>
      {cheio && <div className="leaf-md px-4 py-3 text-xs bg-brand-soft text-[#B84A00] dark:bg-brand/15">Limite de usuários do plano {plan.nome} atingido. Troque de plano em Assinatura para convidar mais pessoas.</div>}

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm min-w-[640px]">
            <thead className="bg-page dark:bg-dk-soft text-muted uppercase text-[10px] tracking-wider font-semibold">
              <tr>{['Usuário', 'Papel', 'Status', 'Último acesso', ''].map((h) => <th key={h} className="px-5 py-3">{h}</th>)}</tr>
            </thead>
            <tbody className="divide-y divide-line dark:divide-dk-line">
              {state.team.map((u) => (
                <tr key={u.id}>
                  <td className="px-5 py-3"><p className="font-medium">{u.nome || 'Convite pendente'}</p><p className="text-[11px] text-muted">{u.email}</p></td>
                  <td className="px-5 py-3 w-48"><Select value={u.role} options={Object.entries(ROLES).map(([v, label]) => ({ value: v, label }))} onChange={(v) => setRole(u.id, v)} /></td>
                  <td className="px-5 py-3"><span className={cx('chip', u.status === 'ativo' ? 'bg-ok/10 text-ok' : 'bg-warn/10 text-warn')}>{u.status === 'ativo' ? 'Ativo' : 'Convite enviado'}</span></td>
                  <td className="px-5 py-3 text-muted text-xs">{u.ultimo || '-'}</td>
                  <td className="px-5 py-3 text-right whitespace-nowrap">
                    {u.status === 'convite' && <button onClick={() => toast(`Convite reenviado para ${u.email}`)} className="text-muted hover:text-brand mr-3" title="Reenviar convite"><RotateCw size={15} /></button>}
                    <button onClick={() => remover(u)} className="text-muted hover:text-bad" title="Remover"><Trash2 size={15} /></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <Modal open={modal} onClose={() => setModal(false)} title="Convidar para a equipe">
        <form onSubmit={convidar} className="space-y-3">
          <div><label className="label">E-mail</label><input type="email" required value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} placeholder="nome@empresa.com.br" className="field" /></div>
          <div><label className="label">Papel</label><Select value={f.role} options={Object.entries(ROLES).map(([v, label]) => ({ value: v, label }))} onChange={(v) => setF({ ...f, role: v })} /><p className="text-[11px] text-muted mt-1.5">{ROLE_DESC[f.role]}</p></div>
          <p className="text-[11px] text-muted">A pessoa recebe um e-mail com o link para criar a senha.</p>
          <div className="flex justify-end gap-2 pt-1"><button type="button" onClick={() => setModal(false)} className="btn-ghost">Cancelar</button><button className="btn-primary">Enviar convite</button></div>
        </form>
      </Modal>
    </div>
  )
}
