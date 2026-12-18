import { useState } from 'react'
import { Download, KeyRound, ShieldCheck, Trash2 } from 'lucide-react'
import { useStore } from '../store'
import { useAuth } from '../auth'
import { PageHead, Toggle } from '../components/ui'
import { api } from '../lib/tickets'

const NOTIF = { chamado: 'Resposta em chamado de suporte', lead: 'Novo lead qualificado pelos agentes', fatura: 'Fatura disponível e lembrete de vencimento', resumo: 'Resumo semanal do Copiloto' }

export default function Perfil({ go }) {
  const { state, update, toast } = useStore()
  const { user } = useAuth()
  const [p, setP] = useState(() => ({ ...state.profile, nome: state.profile.nome || user.nome || '' }))
  const set = (k) => (e) => setP({ ...p, [k]: e.target.value })
  const salvar = (e) => { e.preventDefault(); update((s) => { s.profile = p }); toast('Dados salvos!', 'success') }

  const exportar = () => {
    const url = URL.createObjectURL(new Blob([JSON.stringify({ exportadoEm: new Date().toISOString(), usuario: user, ...state }, null, 2)], { type: 'application/json' }))
    Object.assign(document.createElement('a'), { href: url, download: 'vertice-meus-dados.json' }).click(); URL.revokeObjectURL(url)
    toast('Arquivo com teus dados baixado.', 'success')
  }
  const pedirExclusao = async () => {
    if (!confirm('Abrir pedido de exclusão dos dados da conta? A equipe confirma com você antes de apagar.')) return
    try { await api('POST', { action: 'create', assunto: 'LGPD: pedido de exclusão de dados', categoria: 'Dúvida', texto: `Solicito a exclusão dos dados da conta ${p.empresa} (${user.email}), conforme a LGPD.` }); toast('Pedido aberto em Suporte.', 'success'); go('suporte') } catch (e) { toast(e.message, 'error') }
  }

  return (
    <div className="space-y-6">
      <PageHead title="Perfil" desc="Teus dados, os da empresa, senha, avisos e privacidade." />
      <form onSubmit={salvar} className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="card p-6 space-y-4">
          <h3 className="title">Meus dados</h3>
          <div><label className="label">Nome</label><input value={p.nome} onChange={set('nome')} className="field" /></div>
          <div><label className="label">E-mail de acesso</label><input value={user.email} disabled className="field opacity-60" /></div>
          <div><label className="label">Telefone / WhatsApp</label><input value={p.telefone} onChange={set('telefone')} placeholder="(55) 99999-9999" className="field" /></div>
        </div>
        <div className="card p-6 space-y-4">
          <h3 className="title">Empresa</h3>
          <div><label className="label">Razão social</label><input value={p.empresa} onChange={set('empresa')} className="field" /></div>
          <div className="grid grid-cols-2 gap-3">
            <div><label className="label">Nome fantasia</label><input value={p.fantasia} onChange={set('fantasia')} className="field" /></div>
            <div><label className="label">CNPJ</label><input value={p.cnpj} onChange={set('cnpj')} className="field tabular-nums" /></div>
          </div>
          <div><label className="label">Cidade</label><input value={p.cidade} onChange={set('cidade')} className="field" /></div>
        </div>
        <div className="lg:col-span-2 flex justify-end"><button className="btn-primary">Salvar dados</button></div>
      </form>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="card p-6 space-y-4">
          <h3 className="title">Avisos por e-mail</h3>
          {Object.entries(NOTIF).map(([k, l]) => (
            <div key={k} className="flex items-center justify-between gap-3 py-1"><span className="text-sm">{l}</span><Toggle on={state.profile.notif[k]} onClick={() => update((s) => { s.profile.notif[k] = !s.profile.notif[k] })} /></div>
          ))}
        </div>
        <div className="card p-6 space-y-4">
          <h3 className="title flex items-center gap-2"><KeyRound size={15} className="text-brand" />Senha</h3>
          <p className="text-sm text-muted">Por segurança, a troca de senha é feita por um link enviado ao teu e-mail.</p>
          <button onClick={() => toast(`Link de troca de senha enviado para ${user.email}`, 'success')} className="btn-ghost">Enviar link de troca de senha</button>
          <div className="pt-4 border-t border-line dark:border-dk-line space-y-3">
            <h3 className="title flex items-center gap-2"><ShieldCheck size={15} className="text-brand" />Privacidade (LGPD)</h3>
            <div className="flex flex-wrap gap-2">
              <button onClick={exportar} className="btn-ghost"><Download size={14} />Baixar meus dados</button>
              <button onClick={pedirExclusao} className="btn-ghost hover:!text-bad hover:!border-bad"><Trash2 size={14} />Pedir exclusão da conta</button>
            </div>
            <p className="text-[11px] text-muted">Termos de uso e política de privacidade ficam no site. Dúvidas sobre dados: abra um chamado.</p>
          </div>
        </div>
      </div>
    </div>
  )
}
