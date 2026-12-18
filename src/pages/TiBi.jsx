import { useState } from 'react'
import { Bar, Doughnut, Line } from 'react-chartjs-2'
import { Download, Search } from 'lucide-react'
import { useStore } from '../store'
import { PageHead } from '../components/ui'
import { axis } from '../lib/charts'
import { cx, exportLogsCSV } from '../lib/utils'

const INFRA = [['API WhatsApp', 'Uptime 99.98% · 42ms', 'ok'], ['Webhooks', 'Uptime 99.95% · 68ms', 'ok'], ['Banco Vetorial RAG', 'Uptime 100% · 18ms', 'ok'], ['Fila de Eventos', 'Uptime 99.92% · 110ms', 'warn']]

export default function TiBi({ dark }) {
  const { state, toast } = useStore()
  const [q, setQ] = useState('')
  const logs = state.logs.filter((l) => `${l.agent} ${l.event} ${l.type}`.toLowerCase().includes(q.toLowerCase()))
  const base = { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } } }

  return (
    <div className="space-y-6">
      <PageHead title="T.I. e B.I." desc="Performance analítica, infraestrutura e auditoria de logs.">
        <button onClick={() => { exportLogsCSV(state.logs); toast('CSV exportado!', 'success') }} className="btn-primary"><Download size={16} />Exportar CSV</button>
      </PageHead>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="card p-5 flex flex-col"><h3 className="title mb-3">Conversas por agente</h3><div className="relative flex-1 min-h-[220px]">
          <Bar data={{ labels: state.agents.map((a) => a.name), datasets: [{ data: state.agents.map((a) => a.convs), backgroundColor: state.agents.map((a) => a.color), borderRadius: { topLeft: 8, bottomRight: 0, topRight: 0, bottomLeft: 0 } }] }}
            options={{ ...base, scales: { x: { ...axis(dark), grid: { display: false } }, y: axis(dark) } }} />
        </div></div>
        <div className="card p-5 flex flex-col"><h3 className="title mb-3">Conversas por canal</h3><div className="relative flex-1 min-h-[220px]">
          <Doughnut data={{ labels: ['WhatsApp', 'Instagram', 'E-mail', 'Webchat'], datasets: [{ data: [48, 28, 14, 10], backgroundColor: ['#FF6A00', '#AB4700', '#D97706', '#57534E'], borderWidth: 0 }] }}
            options={{ responsive: true, maintainAspectRatio: false, cutout: '64%', plugins: { legend: { position: 'bottom', labels: { color: dark ? '#A39A91' : '#7A7470', boxWidth: 10, font: { size: 11 } } } } }} />
        </div></div>
        <div className="card p-5 flex flex-col"><h3 className="title mb-3">Latência média (ms) / dia</h3><div className="relative flex-1 min-h-[220px]">
          <Line data={{ labels: ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom'], datasets: [{ data: [340, 310, 295, 380, 305, 270, 260], borderColor: '#16A34A', pointBackgroundColor: '#16A34A', tension: 0.3 }] }}
            options={{ ...base, scales: { x: { ...axis(dark), grid: { display: false } }, y: axis(dark) } }} />
        </div></div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {INFRA.map(([n, d, st]) => (
          <div key={n} className="card p-4 flex items-center justify-between">
            <div><p className="text-sm font-semibold">{n}</p><p className="text-[11px] text-muted tabular-nums">{d}</p></div>
            <span className={cx('w-2.5 h-2.5 rounded-full', st === 'ok' ? 'bg-ok' : 'bg-warn animate-pulse')} />
          </div>
        ))}
      </div>

      <div className="card overflow-hidden">
        <div className="p-4 border-b border-line dark:border-dk-line flex flex-wrap items-center justify-between gap-3">
          <h3 className="title">Logs & auditoria</h3>
          <div className="relative w-64"><Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar em logs..." className="field pl-9 py-2 text-xs" /></div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs min-w-[700px]">
            <thead className="bg-page dark:bg-dk-soft text-muted uppercase text-[10px] tracking-wider font-semibold">
              <tr>{['Timestamp', 'Agente', 'Tipo', 'Evento', 'Latência', 'Tokens'].map((h) => <th key={h} className="px-4 py-3">{h}</th>)}</tr>
            </thead>
            <tbody className="divide-y divide-line dark:divide-dk-line tabular-nums">
              {logs.map((l, i) => (
                <tr key={i} className="hover:bg-page/60 dark:hover:bg-dk-soft/50">
                  <td className="px-4 py-3 font-mono text-muted">{l.ts}</td><td className="px-4 py-3 font-semibold">{l.agent}</td>
                  <td className="px-4 py-3"><span className={cx('badge', ['Fallback', 'Escalamento'].includes(l.type) ? 'bg-bad/10 text-bad' : 'bg-ok/10 text-ok')}>{l.type}</span></td>
                  <td className="px-4 py-3">{l.event}</td><td className="px-4 py-3">{l.latency}</td><td className="px-4 py-3">{l.tokens}</td>
                </tr>
              ))}
              {!logs.length && <tr><td colSpan={6} className="px-4 py-6 text-center text-muted">Nenhum log encontrado.</td></tr>}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
