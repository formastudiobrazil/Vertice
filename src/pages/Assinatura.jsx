import { useState } from 'react'
import { Check, Copy, CreditCard, FileText, QrCode, Receipt } from 'lucide-react'
import { useStore } from '../store'
import { Modal, PageHead } from '../components/ui'
import { CICLOS, precoCiclo } from '../data/defaults'
import { brl, cx } from '../lib/utils'

export const FAT_ST = { pago: ['Pago', 'bg-ok/10 text-ok'], aberta: ['Em aberto', 'bg-brand-soft text-[#B84A00] dark:bg-brand/15 dark:text-brand'], vencida: ['Vencida', 'bg-bad/10 text-bad'] }
const Bar = ({ v, max }) => <div className="h-2 bg-line dark:bg-dk-line rounded-full overflow-hidden"><div className={cx('h-full', v / max > 0.9 ? 'bg-bad' : 'bg-brand')} style={{ width: `${Math.min(100, (v / max) * 100)}%` }} /></div>

export default function Assinatura() {
  const { state, update, toast } = useStore()
  const sub = state.subscription
  const plan = state.plans.find((p) => p.id === sub.plano)
  const [ciclo, setCiclo] = useState(sub.ciclo)
  const [troca, setTroca] = useState(null)
  const [pagar, setPagar] = useState(null)
  const [metodo, setMetodo] = useState('pix')
  const atual = precoCiclo(plan, sub.ciclo)

  const confirmarTroca = () => {
    update((s) => { s.subscription.plano = troca.id; s.subscription.ciclo = ciclo })
    toast(`Plano alterado para ${troca.nome} (${CICLOS[ciclo][0].toLowerCase()}). Vale a partir da próxima fatura.`, 'success'); setTroca(null)
  }
  const pagou = () => {
    update((s) => { const f = s.invoices.find((x) => x.id === pagar.id); f.status = 'pago'; f.metodo = { pix: 'Pix', boleto: 'Boleto', cartao: 'Cartão' }[metodo] })
    toast('Pagamento registrado. Obrigado!', 'success'); setPagar(null)
  }

  return (
    <div className="space-y-6">
      <PageHead title="Assinatura" desc="Teu plano, uso do mês, faturas e forma de pagamento." />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="card p-6 lg:col-span-2 space-y-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="label !mb-1">Plano atual</p>
              <p className="text-2xl font-semibold">{plan.nome} <span className="chip bg-ok/10 text-ok align-middle ml-1">{sub.status === 'ativa' ? 'Ativa' : sub.status}</span></p>
              <p className="text-sm text-muted mt-1">{CICLOS[sub.ciclo][0]} · {brl(atual.mes)}/mês{atual.meses > 1 ? ` · ${brl(atual.total)} por ${atual.meses} meses` : ''}</p>
            </div>
            <div className="text-right text-sm"><p className="label !mb-1">Próxima cobrança</p><p className="font-semibold">{sub.proxima}</p><p className="text-xs text-muted">cliente desde {sub.desde}</p></div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 pt-4 border-t border-line dark:border-dk-line text-sm">
            <div className="space-y-1.5"><div className="flex justify-between"><span className="text-muted text-xs">Conversas no mês</span><span className="tabular-nums text-xs font-semibold">{sub.usoConversas.toLocaleString('pt-BR')}/{plan.conversas ? plan.conversas.toLocaleString('pt-BR') : 'ilimitado'}</span></div>{plan.conversas > 0 && <Bar v={sub.usoConversas} max={plan.conversas} />}</div>
            <div className="space-y-1.5"><div className="flex justify-between"><span className="text-muted text-xs">Agentes</span><span className="tabular-nums text-xs font-semibold">{state.agents.length}/{plan.agentes >= 99 ? 'ilimitado' : plan.agentes}</span></div>{plan.agentes < 99 && <Bar v={state.agents.length} max={plan.agentes} />}</div>
            <div className="space-y-1.5"><div className="flex justify-between"><span className="text-muted text-xs">Usuários</span><span className="tabular-nums text-xs font-semibold">{state.team.length}/{plan.usuarios >= 99 ? 'ilimitado' : plan.usuarios}</span></div>{plan.usuarios < 99 && <Bar v={state.team.length} max={plan.usuarios} />}</div>
          </div>
        </div>
        <div className="card p-6 space-y-3">
          <p className="label !mb-0">Forma de pagamento</p>
          <div className="leaf-md p-4 bg-page dark:bg-dk-soft flex items-center gap-3"><div className="leaf-sm w-10 h-10 bg-brand-soft dark:bg-brand/15 text-brand flex items-center justify-center"><QrCode size={18} /></div><div><p className="text-sm font-medium">{sub.metodo}</p><p className="text-[11px] text-muted">Cobrança enviada por e-mail 5 dias antes</p></div></div>
          <p className="text-[11px] text-muted leading-relaxed">Pix, boleto ou cartão pelo Asaas. Dá para trocar a forma em cada fatura.</p>
        </div>
      </div>

      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="title">Planos</h2>
          <div className="leaf-md flex gap-1 p-1 bg-card dark:bg-dk-card border border-line dark:border-dk-line">
            {Object.entries(CICLOS).map(([k, [l, d]]) => (
              <button key={k} onClick={() => setCiclo(k)} className={cx('leaf-sm px-3.5 py-1.5 text-xs font-semibold', ciclo === k ? 'bg-brand text-white' : 'text-muted hover:text-brand')}>{l}{d > 0 && <span className={cx('ml-1', ciclo === k ? 'text-white/80' : 'text-ok')}>-{d * 100}%</span>}</button>
            ))}
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {state.plans.filter((p) => p.ativo).map((p) => {
            const pr = precoCiclo(p, ciclo)
            const eh = p.id === sub.plano && ciclo === sub.ciclo
            return (
              <div key={p.id} className={cx('card p-6 flex flex-col gap-4 relative', p.destaque && '!border-brand')}>
                {p.destaque && <span className="badge bg-brand text-white absolute -top-2.5 left-6 px-2 py-1">Mais escolhido</span>}
                <div><p className="text-lg font-semibold">{p.nome}</p><p className="text-xs text-muted mt-1 min-h-[32px]">{p.desc}</p></div>
                <div>{p.preco ? <><p className="text-3xl font-semibold tabular-nums">{brl(pr.mes)}<span className="text-sm text-muted font-normal">/mês</span></p>{pr.meses > 1 && <p className="text-[11px] text-muted">{brl(pr.total)} a cada {pr.meses} meses</p>}</> : <p className="text-3xl font-semibold">Sob consulta</p>}</div>
                <ul className="space-y-2 text-sm flex-1">
                  {[`${p.agentes >= 99 ? 'Agentes ilimitados' : p.agentes + ' agentes de IA'}`, `${p.conversas ? p.conversas.toLocaleString('pt-BR') + ' conversas/mês' : 'Conversas ilimitadas'}`, `${p.usuarios >= 99 ? 'Usuários ilimitados' : 'Até ' + p.usuarios + ' usuários'}`].map((x) => <li key={x} className="flex gap-2 items-center"><Check size={15} className="text-brand shrink-0" />{x}</li>)}
                </ul>
                {eh ? <button disabled className="btn-ghost">Plano atual</button>
                  : p.preco ? <button onClick={() => setTroca(p)} className={p.destaque ? 'btn-primary' : 'btn-soft'}>Escolher {p.nome}</button>
                  : <a href={'https://wa.me/5555999545645?text=' + encodeURIComponent('Quero saber do plano Enterprise do VÉRTICE.')} target="_blank" rel="noopener" className="btn-soft">Falar com a equipe</a>}
              </div>
            )
          })}
        </div>
      </div>

      <div className="card overflow-hidden">
        <div className="px-5 py-4 border-b border-line dark:border-dk-line flex items-center gap-2"><Receipt size={16} className="text-brand" /><h3 className="title">Faturas</h3></div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm min-w-[600px]">
            <thead className="bg-page dark:bg-dk-soft text-muted uppercase text-[10px] tracking-wider font-semibold"><tr>{['Referência', 'Vencimento', 'Valor', 'Status', ''].map((h) => <th key={h} className="px-5 py-3">{h}</th>)}</tr></thead>
            <tbody className="divide-y divide-line dark:divide-dk-line">
              {state.invoices.map((f) => (
                <tr key={f.id}>
                  <td className="px-5 py-3 font-medium">{f.ref}</td><td className="px-5 py-3 text-muted">{f.venc}</td><td className="px-5 py-3 tabular-nums">{brl(f.valor)}</td>
                  <td className="px-5 py-3"><span className={cx('chip', FAT_ST[f.status][1])}>{FAT_ST[f.status][0]}</span>{f.metodo && <span className="text-[11px] text-muted ml-2">{f.metodo}</span>}</td>
                  <td className="px-5 py-3 text-right">{f.status === 'pago' ? <button onClick={() => toast('Recibo enviado para o teu e-mail.')} className="ghost text-[11px]"><FileText size={12} />Recibo</button> : <button onClick={() => setPagar(f)} className="btn-primary py-1.5 px-3 text-[10px]">Pagar</button>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <Modal open={!!troca} onClose={() => setTroca(null)} title="Trocar de plano">
        {troca && (() => { const pr = precoCiclo(troca, ciclo); return (
          <div className="space-y-4 text-sm">
            <p>De <b>{plan.nome}</b> ({CICLOS[sub.ciclo][0].toLowerCase()}) para <b>{troca.nome}</b> ({CICLOS[ciclo][0].toLowerCase()}).</p>
            <div className="leaf-md p-4 bg-page dark:bg-dk-soft space-y-1"><div className="flex justify-between"><span className="text-muted">Valor por mês</span><b className="tabular-nums">{brl(pr.mes)}</b></div>{pr.meses > 1 && <div className="flex justify-between"><span className="text-muted">Cobrança a cada {pr.meses} meses</span><b className="tabular-nums">{brl(pr.total)}</b></div>}</div>
            <p className="text-[11px] text-muted">A mudança vale a partir da próxima fatura ({sub.proxima}).</p>
            <div className="flex justify-end gap-2"><button onClick={() => setTroca(null)} className="btn-ghost">Cancelar</button><button onClick={confirmarTroca} className="btn-primary">Confirmar troca</button></div>
          </div>) })()}
      </Modal>

      <Modal open={!!pagar} onClose={() => setPagar(null)} title={`Pagar fatura ${pagar?.ref || ''}`}>
        {pagar && (
          <div className="space-y-4">
            <p className="text-2xl font-semibold tabular-nums">{brl(pagar.valor)} <span className="text-xs text-muted font-normal">vence {pagar.venc}</span></p>
            <div className="grid grid-cols-3 gap-2">
              {[['pix', 'Pix', QrCode], ['boleto', 'Boleto', FileText], ['cartao', 'Cartão', CreditCard]].map(([k, l, I]) => (
                <button key={k} onClick={() => setMetodo(k)} className={cx('leaf-md p-3 border flex flex-col items-center gap-1.5 text-xs font-medium', metodo === k ? 'border-brand bg-brand-soft text-[#B84A00] dark:bg-brand/15' : 'border-line dark:border-dk-line text-muted hover:border-brand')}><I size={18} />{l}</button>
              ))}
            </div>
            {metodo === 'pix' && <div className="leaf-md p-4 bg-page dark:bg-dk-soft space-y-2"><div className="w-36 h-36 mx-auto leaf-md bg-white border border-line flex items-center justify-center text-muted"><QrCode size={64} /></div><button onClick={() => toast('Código Pix copiado!')} className="btn-ghost w-full"><Copy size={14} />Copiar código Pix</button></div>}
            {metodo === 'boleto' && <button onClick={() => toast('Boleto enviado para o teu e-mail.')} className="btn-ghost w-full"><FileText size={14} />Gerar boleto</button>}
            {metodo === 'cartao' && <p className="text-xs text-muted">Você vai para o ambiente seguro do Asaas para digitar o cartão. O VÉRTICE não guarda dados de cartão.</p>}
            <p className="text-[11px] text-muted">Pagamentos processados pelo Asaas. Tela de demonstração: a confirmação real chega automática quando o Asaas estiver ligado.</p>
            <div className="flex justify-end gap-2"><button onClick={() => setPagar(null)} className="btn-ghost">Fechar</button><button onClick={pagou} className="btn-primary">Simular pagamento</button></div>
          </div>
        )}
      </Modal>
    </div>
  )
}
