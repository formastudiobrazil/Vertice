import { useState } from 'react'
import { Search } from 'lucide-react'
import { PageHead } from '../components/ui'
import Conversa from '../components/Conversa'
import { ST } from '../lib/tickets'
import { cx } from '../lib/utils'
import { TicketRow, useTickets } from './Suporte'

// Painel master da equipe FormaStudio: todos os chamados de todos os clientes
export default function Chamados() {
  const { list, persist, erro, patch } = useTickets()
  const [filtro, setFiltro] = useState('pendentes')
  const [q, setQ] = useState('')
  const [aberto, setAberto] = useState(null)
  const cur = list?.find((x) => x.id === aberto)
  const all = list || []
  const count = (k) => all.filter((t) => t.status === k).length
  const pend = all.filter((t) => t.status !== 'resolvido')

  const shown = (filtro === 'pendentes' ? pend : filtro === 'todos' ? all : all.filter((t) => t.status === filtro))
    .filter((t) => `${t.assunto} ${t.nome} ${t.email} ${t.categoria}`.toLowerCase().includes(q.toLowerCase()))
    .sort((a, b) => (b.ultimaMsgPor === 'cliente') - (a.ultimaMsgPor === 'cliente') || b.atualizadoEm - a.atualizadoEm)

  return (
    <div className="space-y-5">
      <PageHead title="Chamados" desc="Equipe FormaStudio: chamados abertos pelos clientes do VÉRTICE." />
      {!persist && <div className="leaf-md px-4 py-3 text-xs bg-warn/10 text-warn">Armazenamento de teste ativo. Conecte o Upstash Redis na Vercel para os chamados não se perderem.</div>}
      {erro && <div className="leaf-md px-4 py-3 text-xs bg-bad/10 text-bad">{erro}</div>}

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[['Aguardando equipe', pend.filter((t) => t.ultimaMsgPor === 'cliente').length, 'text-brand'], ['Abertos', count('aberto')], ['Em andamento', count('andamento'), 'text-warn'], ['Resolvidos', count('resolvido'), 'text-ok']].map(([l, v, c]) => (
          <div key={l} className="card p-4"><p className="label !mb-0">{l}</p><p className={cx('text-2xl font-semibold tabular-nums mt-1', c)}>{v}</p></div>
        ))}
      </div>

      <div className="card overflow-hidden">
        <div className="px-5 py-3.5 border-b border-line dark:border-dk-line flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-1.5">
            {[['pendentes', 'Pendentes'], ...Object.entries(ST).map(([k, v]) => [k, v[0]]), ['todos', 'Todos']].map(([k, l]) => (
              <button key={k} onClick={() => setFiltro(k)} className={cx('leaf-sm px-3 py-1.5 text-xs font-semibold', filtro === k ? 'bg-brand text-white' : 'bg-page dark:bg-dk-soft text-muted hover:text-brand')}>{l}</button>
            ))}
          </div>
          <div className="relative w-60"><Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar cliente ou assunto..." className="field pl-9 py-2 text-xs" /></div>
        </div>
        {list === null ? <p className="p-6 text-sm text-muted">Carregando...</p>
          : shown.length ? <div className="divide-y divide-line dark:divide-dk-line">{shown.map((t) => <TicketRow key={t.id} t={t} master onOpen={() => setAberto(t.id)} />)}</div>
          : <p className="p-8 text-sm text-muted text-center">Nenhum chamado aqui.</p>}
      </div>

      {cur && <Conversa tk={cur} master onClose={() => setAberto(null)} onChange={(t) => patch(t, cur.id)} />}
    </div>
  )
}
