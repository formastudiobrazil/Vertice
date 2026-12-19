import { useCallback, useEffect, useState } from 'react'
import { Download, Search, Trash2 } from 'lucide-react'
import { useStore } from '../../store'
import { getToken } from '../../auth'
import { Modal, PageHead } from '../../components/ui'
import { brl, cx } from '../../lib/utils'

export const L_ST = {
  novo: ['Novo', 'bg-brand-soft text-[#B84A00] dark:bg-brand/15 dark:text-brand'],
  contato: ['Em contato', 'bg-warn/10 text-warn'],
  proposta: ['Proposta / checkout', 'bg-[#EEF2FF] text-[#4338CA] dark:bg-[#4338CA]/20 dark:text-[#A5B4FC]'],
  ganho: ['Ganho', 'bg-ok/10 text-ok'],
  perdido: ['Perdido', 'bg-line text-muted dark:bg-dk-line'],
}
const when = (ms) => new Date(ms).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })
const fone = (d) => (d || '').replace(/^(\d{2})(\d{4,5})(\d{4})$/, '($1) $2-$3')
const waLink = (l) => `https://wa.me/55${l.fone}?text=${encodeURIComponent(`Oi ${l.nome.split(' ')[0]}, aqui é da VÉRTICE. Vi o diagnóstico comercial da ${l.empresa} e queria te mostrar como chegar nos números que apareceram por lá. Tem 20 minutos essa semana?`)}`

// "npm run dev" não tem /api: usa exemplos guardados no navegador
const DEV = import.meta.env.DEV
const DK = 'vertice_dev_leads'
const seed = () => [
  { id: 'l1', criadoEm: Date.now() - 36e5, atualizadoEm: Date.now() - 36e5, status: 'novo', obs: '', vezes: 1, empresa: 'Distribuidora Pampa', nome: 'Carlos Souza', cargo: 'Dono ou sócio', email: 'carlos@pampa.com.br', fone: '55999998888', segmento: 'Distribuidora', cidade: 'Santa Maria/RS', numeros: { leads: 80, propostas: 30, vendas: 12, ticket: 3500, clientes: 150 }, respostas: { 'Como a prospecção acontece hoje?': 'Depende de indicação', 'E o follow-up com quem já demonstrou interesse?': 'Some no meio das conversas' }, nota: 24, nivel: 'Operação no improviso', parada: 38069, plano: 'Growth' },
  { id: 'l2', criadoEm: Date.now() - 864e5 * 2, atualizadoEm: Date.now() - 864e5, status: 'proposta', obs: 'Pediu para ligar segunda.', vezes: 1, empresa: 'Moveleira Serra', nome: 'Rui Bento', cargo: 'Diretor ou gerente comercial', email: 'rui@moveleira.com', fone: '54991234567', segmento: 'Indústria', cidade: 'Bento Gonçalves/RS', numeros: { leads: 200, propostas: 60, vendas: 15, ticket: 8200, clientes: 420 }, respostas: {}, nota: 51, nivel: 'Operação em construção', parada: 41200, plano: 'Growth', checkout: { pedido: 'VTC-DEMO1', plano: 'growth', ciclo: 'anual', valor: 4703.04, em: Date.now() - 864e5 } },
]
const devAll = () => { try { return JSON.parse(localStorage.getItem(DK)) || seed() } catch { return seed() } }
async function api(method = 'GET', body) {
  if (DEV) {
    let all = devAll()
    if (body?.action === 'status') all.find((x) => x.id === body.id).status = body.status
    if (body?.action === 'obs') all.find((x) => x.id === body.id).obs = body.obs
    if (body?.action === 'delete') all = all.filter((x) => x.id !== body.id)
    localStorage.setItem(DK, JSON.stringify(all))
    return { leads: all, lead: all.find((x) => x.id === body?.id) }
  }
  const r = await fetch('/api/leads', { method, headers: { Authorization: `Bearer ${getToken()}`, ...(body ? { 'Content-Type': 'application/json' } : {}) }, body: body ? JSON.stringify(body) : undefined })
  const d = await r.json().catch(() => ({}))
  if (!r.ok) throw new Error(d.error || 'Erro ao carregar os leads.')
  return d
}

export default function Leads() {
  const { toast } = useStore()
  const [list, setList] = useState(null)
  const [erro, setErro] = useState('')
  const [st, setSt] = useState('todos')
  const [q, setQ] = useState('')
  const [open, setOpen] = useState(null)
  const [obs, setObs] = useState('')

  const load = useCallback(async () => { try { const d = await api(); setList(d.leads); setErro('') } catch (e) { setErro(e.message); setList((l) => l || []) } }, [])
  useEffect(() => { load(); const t = setInterval(load, 30000); return () => clearInterval(t) }, [load])

  const act = async (body, msg) => {
    try {
      const d = await api('POST', body)
      if (body.action === 'delete') { setList((l) => l.filter((x) => x.id !== body.id)); setOpen(null) }
      else setList((l) => l.map((x) => (x.id === body.id ? { ...x, ...(d.lead || {}), ...(body.status ? { status: body.status } : {}), ...(body.action === 'obs' ? { obs: body.obs } : {}) } : x)))
      if (msg) toast(msg, 'success')
    } catch (e) { toast(e.message, 'error') }
  }

  const all = list || []
  const shown = all.filter((l) => (st === 'todos' || l.status === st) && `${l.empresa} ${l.nome} ${l.email} ${l.cidade} ${l.segmento}`.toLowerCase().includes(q.toLowerCase()))
  const semana = all.filter((l) => Date.now() - l.criadoEm < 7 * 864e5).length
  const media = all.length ? Math.round(all.reduce((s, l) => s + (l.nota || 0), 0) / all.length) : 0
  const parada = all.filter((l) => !['ganho', 'perdido'].includes(l.status)).reduce((s, l) => s + (l.parada || 0), 0)
  const cur = all.find((l) => l.id === open)

  const exportar = () => {
    const esc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`
    const rows = [['Data', 'Empresa', 'Nome', 'Cargo', 'E-mail', 'WhatsApp', 'Segmento', 'Cidade', 'Nota', 'Nível', 'Receita parada/mês', 'Plano recomendado', 'Status', 'Pedido', 'Observações'],
      ...shown.map((l) => [when(l.criadoEm), l.empresa, l.nome, l.cargo, l.email, fone(l.fone), l.segmento, l.cidade, l.nota, l.nivel, l.parada, l.plano, L_ST[l.status]?.[0], l.checkout?.pedido || '', l.obs])]
    const url = URL.createObjectURL(new Blob(['\ufeff' + rows.map((r) => r.map(esc).join(';')).join('\n')], { type: 'text/csv;charset=utf-8' }))
    Object.assign(document.createElement('a'), { href: url, download: 'vertice-leads.csv' }).click(); URL.revokeObjectURL(url)
  }

  return (
    <div className="space-y-5">
      <PageHead title="Leads" desc="Quem fez o diagnóstico gratuito no site. Os mais novos aparecem primeiro.">
        <button onClick={exportar} disabled={!shown.length} className="btn-ghost"><Download size={15} />Exportar CSV</button>
      </PageHead>
      {erro && <div className="leaf-md px-4 py-3 text-xs bg-bad/10 text-bad">{erro}</div>}

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[['Leads no total', all.length], ['Últimos 7 dias', semana, 'text-brand'], ['Nota média', `${media}/100`], ['Receita parada em aberto', brl(parada), 'text-ok']].map(([l, v, c]) => (
          <div key={l} className="card p-4"><p className="label !mb-0">{l}</p><p className={cx('text-2xl font-semibold tabular-nums mt-1', c)}>{v}</p></div>
        ))}
      </div>

      <div className="card overflow-hidden">
        <div className="px-5 py-3.5 border-b border-line dark:border-dk-line flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-1.5">
            {[['todos', 'Todos'], ...Object.entries(L_ST).map(([k, v]) => [k, v[0]])].map(([k, l]) => (
              <button key={k} onClick={() => setSt(k)} className={cx('leaf-sm px-3 py-1.5 text-xs font-semibold', st === k ? 'bg-brand text-white' : 'bg-page dark:bg-dk-soft text-muted hover:text-brand')}>{l} <span className="opacity-70">{k === 'todos' ? all.length : all.filter((x) => x.status === k).length}</span></button>
            ))}
          </div>
          <div className="relative w-64"><Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar empresa, nome, cidade..." className="field pl-9 py-2 text-xs" /></div>
        </div>
        {list === null ? <p className="p-6 text-sm text-muted">Carregando...</p> : !shown.length ? <p className="p-8 text-center text-sm text-muted">{all.length ? 'Nenhum lead neste filtro.' : 'Nenhum diagnóstico feito ainda. Quando alguém concluir o diagnóstico gratuito no site, aparece aqui.'}</p> : (
          <div className="overflow-x-auto"><table className="w-full text-left text-sm min-w-[920px]">
            <thead className="bg-page dark:bg-dk-soft text-muted uppercase text-[10px] tracking-wider font-semibold"><tr>{['Empresa', 'Contato', 'Nota', 'Receita parada', 'Plano', 'Status', 'Data'].map((h) => <th key={h} className="px-5 py-3">{h}</th>)}</tr></thead>
            <tbody className="divide-y divide-line dark:divide-dk-line">
              {shown.map((l) => (
                <tr key={l.id} onClick={() => { setOpen(l.id); setObs(l.obs || '') }} className="cursor-pointer hover:bg-page/60 dark:hover:bg-dk-soft/40">
                  <td className="px-5 py-3"><p className="font-medium">{l.empresa}</p><p className="text-[11px] text-muted">{[l.segmento, l.cidade].filter(Boolean).join(' · ')}</p></td>
                  <td className="px-5 py-3"><p>{l.nome}</p><p className="text-[11px] text-muted">{l.email} · {fone(l.fone)}</p></td>
                  <td className="px-5 py-3 tabular-nums"><span className={cx('font-semibold', l.nota < 40 ? 'text-bad' : l.nota < 70 ? 'text-warn' : 'text-ok')}>{l.nota}</span><span className="text-muted">/100</span></td>
                  <td className="px-5 py-3 tabular-nums whitespace-nowrap">{brl(l.parada)}</td>
                  <td className="px-5 py-3">{l.plano}{l.checkout && <p className="text-[11px] text-[#4338CA] dark:text-[#A5B4FC]">Foi ao checkout</p>}</td>
                  <td className="px-5 py-3"><span className={cx('chip', L_ST[l.status]?.[1])}>{L_ST[l.status]?.[0]}</span></td>
                  <td className="px-5 py-3 text-xs text-muted whitespace-nowrap">{when(l.criadoEm)}{l.vezes > 1 && <p>refez {l.vezes}x</p>}</td>
                </tr>
              ))}
            </tbody>
          </table></div>
        )}
      </div>

      <Modal open={!!cur} onClose={() => setOpen(null)} title={cur?.empresa || ''}>
        {cur && (
          <div className="space-y-4 text-sm max-h-[70vh] overflow-y-auto pr-1">
            <div className="flex flex-wrap gap-2 items-center"><span className={cx('chip', L_ST[cur.status][1])}>{L_ST[cur.status][0]}</span><span className="text-[11px] text-muted">diagnóstico em {when(cur.criadoEm)}</span></div>
            <div className="grid grid-cols-2 gap-3">
              <div><p className="label !mb-0.5">Responsável</p>{cur.nome}<p className="text-[11px] text-muted">{cur.cargo}</p></div>
              <div><p className="label !mb-0.5">Contato</p><a href={`mailto:${cur.email}`} className="text-[#B84A00] break-all">{cur.email}</a><p>{fone(cur.fone)}</p></div>
              <div><p className="label !mb-0.5">Nota</p><b>{cur.nota}/100</b> <span className="text-muted text-xs">{cur.nivel}</span></div>
              <div><p className="label !mb-0.5">Receita parada</p><b>{brl(cur.parada)}</b>/mês</div>
              <div><p className="label !mb-0.5">Plano recomendado</p>{cur.plano}</div>
              <div><p className="label !mb-0.5">Checkout</p>{cur.checkout ? <>{cur.checkout.pedido}<p className="text-[11px] text-muted">{brl(cur.checkout.valor)} · {cur.checkout.ciclo}</p></> : <span className="text-muted">Não foi</span>}</div>
            </div>
            <div className="leaf-md p-3 bg-page dark:bg-dk-soft grid grid-cols-5 gap-2 text-center text-xs">
              {[['Contatos/mês', cur.numeros?.leads], ['Propostas', cur.numeros?.propostas], ['Vendas', cur.numeros?.vendas], ['Ticket', brl(cur.numeros?.ticket)], ['Carteira', cur.numeros?.clientes]].map(([l, v]) => <div key={l}><p className="text-muted text-[10px]">{l}</p><p className="font-semibold tabular-nums">{v ?? '-'}</p></div>)}
            </div>
            {Object.keys(cur.respostas || {}).length > 0 && (
              <div><p className="label">Respostas</p><div className="space-y-1.5">{Object.entries(cur.respostas).map(([k, v]) => <div key={k} className="flex justify-between gap-3 text-xs border-b border-line dark:border-dk-line pb-1.5"><span className="text-muted">{k}</span><span className="font-medium text-right">{v}</span></div>)}</div></div>
            )}
            <div><p className="label">Status</p><div className="flex flex-wrap gap-1.5">{Object.entries(L_ST).map(([k, v]) => <button key={k} onClick={() => act({ action: 'status', id: cur.id, status: k })} className={cx('chip border', cur.status === k ? 'border-brand ' + v[1] : 'border-line dark:border-dk-line text-muted hover:text-brand')}>{v[0]}</button>)}</div></div>
            <div><label className="label">Observações</label><textarea rows={3} value={obs} onChange={(e) => setObs(e.target.value)} onBlur={() => obs !== (cur.obs || '') && act({ action: 'obs', id: cur.id, obs }, 'Observação salva.')} className="field text-xs" placeholder="Ex.: ligar segunda de manhã" /></div>
            <div className="flex flex-wrap gap-2 pt-1">
              <a href={waLink(cur)} target="_blank" rel="noopener" className="btn-primary" onClick={() => cur.status === 'novo' && act({ action: 'status', id: cur.id, status: 'contato' })}>Chamar no WhatsApp</a>
              <a href={`mailto:${cur.email}`} className="btn-ghost">Enviar e-mail</a>
              <button onClick={() => confirm(`Excluir o lead ${cur.empresa}?`) && act({ action: 'delete', id: cur.id }, 'Lead excluído.')} className="btn-ghost ml-auto hover:!text-bad hover:!border-bad"><Trash2 size={14} /></button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  )
}
