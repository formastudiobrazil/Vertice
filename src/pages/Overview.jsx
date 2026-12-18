import { useMemo, useState } from 'react'
import { Line } from 'react-chartjs-2'
import { Logo } from '../components/ui'
import patternV from '../assets/pattern-v.svg'
import { useStore } from '../store'
import { axis } from '../lib/charts'
import { cx } from '../lib/utils'

const SERIES = {
  7: [102, 118, 124, 119, 142, 138, 162],
  14: [68, 92, 86, 112, 106, 92, 84, 118, 129, 122, 145, 138, 124, 162],
  30: Array.from({ length: 30 }, (_, i) => Math.round(70 + i * 2.8 + Math.sin(i) * 18)),
}
const KPIS = [
  ['Conversas (30 dias)', '1.630', '+18% vs. mês anterior'],
  ['Leads qualificados', '286', '+24% vs. mês anterior'],
  ['Tempo médio de resposta', '8 s', '-62% vs. mês anterior'],
  ['Taxa de conversão', '11,4%', '+2,1 pp vs. mês anterior'],
]
const EVENTS = ['Sofia agendou uma reunião para amanhã', 'Rafael fechou um contrato no WhatsApp', 'Marina qualificou um lead do Instagram', 'Lucas resolveu uma dúvida de integração']

export default function Overview({ go, dark }) {
  const { state, update, toast } = useStore()
  const [range, setRange] = useState(14)
  const active = state.agents.filter((a) => a.status === 'active').length

  const data = useMemo(() => {
    const d = SERIES[range]
    return {
      labels: d.map((_, i) => `D-${d.length - i}`),
      datasets: [{
        data: d, borderColor: '#FF6A00', borderWidth: 2.5, tension: 0.3, pointRadius: 3, pointBackgroundColor: '#FF6A00', fill: true,
        backgroundColor: ({ chart }) => {
          const { ctx, chartArea } = chart
          if (!chartArea) return 'transparent'
          const g = ctx.createLinearGradient(0, chartArea.top, 0, chartArea.bottom)
          g.addColorStop(0, 'rgba(255,106,0,.24)'); g.addColorStop(1, 'rgba(255,106,0,0)')
          return g
        },
      }],
    }
  }, [range])

  const simulate = () => {
    update((s) => { s.liveFeed.unshift({ text: EVENTS[Math.floor(Math.random() * EVENTS.length)], time: 'agora' }); s.liveFeed = s.liveFeed.slice(0, 10) })
    toast('Novo evento adicionado!')
  }

  return (
    <div className="space-y-6">
      <div className="leaf relative overflow-hidden text-white p-6 sm:p-8 lg:p-10 bg-gradient-to-br from-brand to-[#FF8A33]">
        {/* Pattern da VÉRTICE: contornos saindo do V (mobile: ancorado na direita) */}
        <img src={patternV} alt="" aria-hidden="true" className="md:hidden absolute pointer-events-none opacity-[.22] max-w-none" style={{ width: 2950, right: -1475 + 40, top: '50%', transform: 'translateY(-50%)' }} />
        <div className="relative flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="max-w-2xl space-y-3">
            <p className="text-[11px] font-semibold tracking-[0.16em] uppercase text-white/85">Gestão comercial de alta performance</p>
            <h1 className="text-3xl sm:text-4xl lg:text-[42px] font-semibold leading-[1.12] tracking-tight">Teu próximo cliente já te chamou.<br />Tu só demorou.</h1>
            <p className="text-sm sm:text-base text-white/90 font-light">{active} agentes ativos respondendo em 8 s, 24 horas por dia.</p>
            <div className="flex flex-wrap gap-3 pt-3">
              <button onClick={() => go('conversations')} className="btn bg-white text-brand hover:bg-brand-soft">Abrir conversas</button>
              <button onClick={() => go('copilot')} className="btn bg-white/15 hover:bg-white/25 border border-white/35">Falar com o Copiloto</button>
            </div>
          </div>
          <div className="hidden md:block relative w-44 h-44 shrink-0">
            <img src={patternV} alt="" aria-hidden="true" className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 max-w-none pointer-events-none opacity-[.28]" style={{ width: 2950 }} />
            <div className="relative w-full h-full flex items-center justify-center">
              <Logo mark className="h-28 [&_path]:!fill-white drop-shadow-[0_6px_18px_rgba(120,40,0,.25)]" />
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {KPIS.map(([l, v, d]) => (
          <div key={l} className="card p-5">
            <p className="label !mb-0">{l}</p>
            <p className="text-3xl font-semibold mt-2 tabular-nums">{v}</p>
            <p className="text-xs font-medium text-ok mt-2">{d}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="card lg:col-span-2 p-5 sm:p-6 flex flex-col">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <h2 className="title">Conversas por dia (últimos {range} dias)</h2>
            <div className="leaf-md flex gap-1 p-1 bg-page dark:bg-dk-soft border border-line dark:border-dk-line">
              {[7, 14, 30].map((r) => (
                <button key={r} onClick={() => setRange(r)} className={cx('leaf-sm px-3 py-1 text-xs font-semibold', r === range ? 'bg-brand text-white' : 'text-muted hover:text-brand')}>{r}d</button>
              ))}
            </div>
          </div>
          <div className="relative flex-1 min-h-[260px]">
            <Line data={data} options={{ responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } }, scales: { x: { ...axis(dark), grid: { display: false } }, y: { ...axis(dark), beginAtZero: true } } }} />
          </div>
        </div>

        <div className="card p-5 sm:p-6 flex flex-col">
          <div className="flex items-center justify-between gap-2 mb-4">
            <h2 className="title">Atividade ao vivo</h2>
            <button onClick={simulate} className="btn-soft py-1.5 px-3 text-[10px]">Simular evento</button>
          </div>
          <div className="space-y-3 overflow-y-auto max-h-[290px] pr-1">
            {state.liveFeed.map((f, i) => (
              <div key={i} className="flex gap-3 pb-3 border-b border-line dark:border-dk-line last:border-0">
                <span className="mt-1.5 w-2 h-2 leaf-xs bg-brand shrink-0" />
                <div><p className="text-sm">{f.text}</p><p className="text-[11px] text-muted mt-0.5">{f.time}</p></div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
