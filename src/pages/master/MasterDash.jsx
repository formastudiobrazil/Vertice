import { Bar, Doughnut } from 'react-chartjs-2'
import { useStore } from '../../store'
import { PageHead } from '../../components/ui'
import { axis } from '../../lib/charts'
import { brl } from '../../lib/utils'
import { mrrDe } from './Empresas'
import { useTickets } from '../Suporte'

export default function MasterDash({ go, dark }) {
  const { state } = useStore()
  const { list } = useTickets()
  const T = state.tenants
  const pagantes = T.filter((t) => ['ativa', 'atraso'].includes(t.status))
  const mrr = pagantes.reduce((s, t) => s + mrrDe(t, state.plans), 0)
  const atraso = state.charges.filter((c) => c.status === 'vencida')
  const chamados = (list || []).filter((t) => t.status !== 'resolvido' && t.ultimaMsgPor === 'cliente').length
  const porPlano = state.plans.map((p) => T.filter((t) => t.plano === p.id && t.status !== 'bloqueada').length)
  const KPI = [
    ['MRR (receita mensal)', brl(mrr), 'text-ok', 'financeiro'], ['ARR projetado', brl(mrr * 12), '', 'financeiro'],
    ['Empresas pagantes', pagantes.length, '', 'empresas'], ['Em trial', T.filter((t) => t.status === 'trial').length, 'text-brand', 'empresas'],
    ['Inadimplência', brl(atraso.reduce((s, c) => s + c.valor, 0)), 'text-bad', 'financeiro'], ['Chamados aguardando', chamados, chamados ? 'text-brand' : '', 'chamados'],
  ]
  const MESES = ['Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez']
  const serie = MESES.map((_, i) => Math.round(mrr * (0.55 + i * 0.09)))

  return (
    <div className="space-y-6">
      <PageHead title="Dashboard master" desc="Visão geral de todas as empresas do VÉRTICE." />
      <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        {KPI.map(([l, v, c, to]) => (
          <button key={l} onClick={() => go(to)} className="card p-4 text-left hover:!border-brand/60 transition-colors"><p className="label !mb-0">{l}</p><p className={`text-xl font-semibold tabular-nums mt-1 ${c}`}>{v}</p></button>
        ))}
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="card p-5 lg:col-span-2 flex flex-col"><h3 className="title mb-3">Evolução do MRR</h3><div className="relative flex-1 min-h-[240px]">
          <Bar data={{ labels: MESES, datasets: [{ data: serie, backgroundColor: MESES.map((_, i) => (i === 5 ? '#FF6A00' : 'rgba(255,106,0,.35)')), borderRadius: { topLeft: 8 } }] }}
            options={{ responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false }, tooltip: { callbacks: { label: (c) => brl(c.raw) } } }, scales: { x: { ...axis(dark), grid: { display: false } }, y: { ...axis(dark), ticks: { ...axis(dark).ticks, callback: (v) => 'R$ ' + v / 1000 + 'k' } } } }} />
        </div></div>
        <div className="card p-5 flex flex-col"><h3 className="title mb-3">Empresas por plano</h3><div className="relative flex-1 min-h-[240px]">
          <Doughnut data={{ labels: state.plans.map((p) => p.nome), datasets: [{ data: porPlano, backgroundColor: ['#FFB98A', '#FF6A00', '#AB4700'], borderWidth: 0 }] }}
            options={{ responsive: true, maintainAspectRatio: false, cutout: '64%', plugins: { legend: { position: 'bottom', labels: { color: dark ? '#A39A91' : '#7A7470', boxWidth: 10 } } } }} />
        </div></div>
      </div>
      <div className="card overflow-hidden">
        <div className="px-5 py-4 border-b border-line dark:border-dk-line flex justify-between items-center"><h3 className="title">Precisam de atenção</h3><button onClick={() => go('empresas')} className="ghost text-[11px]">Ver empresas</button></div>
        <div className="divide-y divide-line dark:divide-dk-line">
          {T.filter((t) => ['atraso', 'trial', 'bloqueada'].includes(t.status)).map((t) => (
            <div key={t.id} className="px-5 py-3.5 flex items-center gap-4 text-sm">
              <div className="flex-1 min-w-0"><p className="font-medium">{t.nome}</p><p className="text-[11px] text-muted">{t.resp} · {t.email}</p></div>
              <span className="text-xs text-muted">{t.status === 'atraso' ? 'Fatura vencida' : t.status === 'trial' ? 'Trial: converter em plano pago' : 'Conta bloqueada'}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
