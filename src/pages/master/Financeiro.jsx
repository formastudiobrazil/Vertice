import { useState } from 'react'
import { Check, Send } from 'lucide-react'
import { useStore } from '../../store'
import { PageHead } from '../../components/ui'
import { FAT_ST } from '../Assinatura'
import { brl, cx } from '../../lib/utils'

export default function Financeiro() {
  const { state, update, toast } = useStore()
  const [st, setSt] = useState('todas')
  const C = state.charges
  const soma = (k) => C.filter((c) => c.status === k).reduce((s, c) => s + c.valor, 0)
  const list = C.filter((c) => st === 'todas' || c.status === st)

  return (
    <div className="space-y-5">
      <PageHead title="Financeiro" desc="Cobranças de todas as empresas (Asaas: Pix, boleto e cartão, com split)." />
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[['Recebido', soma('pago'), 'text-ok'], ['A receber', soma('aberta'), 'text-brand'], ['Vencido', soma('vencida'), 'text-bad']].map(([l, v, c]) => (
          <div key={l} className="card p-4"><p className="label !mb-0">{l}</p><p className={cx('text-2xl font-semibold tabular-nums mt-1', c)}>{brl(v)}</p></div>
        ))}
      </div>
      <div className="leaf-md px-4 py-3 text-xs bg-page dark:bg-dk-soft border border-line dark:border-dk-line text-muted">Integração com Asaas pendente: hoje as cobranças são de exemplo. Quando ligar, elas chegam e baixam sozinhas pelo webhook.</div>
      <div className="card overflow-hidden">
        <div className="px-5 py-3.5 border-b border-line dark:border-dk-line flex flex-wrap gap-1.5">
          {[['todas', 'Todas'], ...Object.entries(FAT_ST).map(([k, v]) => [k, v[0]])].map(([k, l]) => (
            <button key={k} onClick={() => setSt(k)} className={cx('leaf-sm px-3 py-1.5 text-xs font-semibold', st === k ? 'bg-brand text-white' : 'bg-page dark:bg-dk-soft text-muted hover:text-brand')}>{l}</button>
          ))}
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm min-w-[760px]">
            <thead className="bg-page dark:bg-dk-soft text-muted uppercase text-[10px] tracking-wider font-semibold"><tr>{['Empresa', 'Referência', 'Vencimento', 'Valor', 'Método', 'Status', ''].map((h) => <th key={h} className="px-5 py-3">{h}</th>)}</tr></thead>
            <tbody className="divide-y divide-line dark:divide-dk-line">
              {list.map((c) => (
                <tr key={c.id}>
                  <td className="px-5 py-3 font-medium">{c.tenant}</td><td className="px-5 py-3 text-muted">{c.ref}</td><td className="px-5 py-3 text-muted">{c.venc}</td>
                  <td className="px-5 py-3 tabular-nums">{brl(c.valor)}</td><td className="px-5 py-3 text-muted">{c.metodo}</td>
                  <td className="px-5 py-3"><span className={cx('chip', FAT_ST[c.status][1])}>{FAT_ST[c.status][0]}</span></td>
                  <td className="px-5 py-3 text-right whitespace-nowrap">
                    {c.status !== 'pago' && <>
                      <button onClick={() => toast(`Lembrete de cobrança enviado para ${c.tenant}`)} className="ghost text-[11px] mr-1.5"><Send size={12} />Lembrar</button>
                      <button onClick={() => { update((s) => { s.charges.find((x) => x.id === c.id).status = 'pago'; const t = s.tenants.find((x) => x.nome === c.tenant); if (t?.status === 'atraso') t.status = 'ativa' }); toast('Baixa manual registrada.', 'success') }} className="ghost text-[11px]"><Check size={12} />Dar baixa</button>
                    </>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
