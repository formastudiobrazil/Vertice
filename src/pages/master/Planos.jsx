import { useState } from 'react'
import { Save } from 'lucide-react'
import { useStore } from '../../store'
import { PageHead, Toggle } from '../../components/ui'
import { CICLOS, precoCiclo } from '../../data/defaults'
import { brl } from '../../lib/utils'

export default function Planos() {
  const { state, update, toast } = useStore()
  const [d, setD] = useState(() => structuredClone(state.plans))
  const dirty = JSON.stringify(d) !== JSON.stringify(state.plans)
  const set = (i, k, v) => setD((x) => { const n = structuredClone(x); n[i][k] = v; return n })
  const num = (i, k) => (e) => set(i, k, Math.max(0, Number(e.target.value) || 0))

  return (
    <div className="space-y-5">
      <PageHead title="Planos" desc="Preços e limites de cada plano. Semestral tem 10% e anual 20% de desconto.">
        <button disabled={!dirty} onClick={() => { update((s) => { s.plans = d }); toast('Planos salvos!', 'success') }} className="btn-primary"><Save size={16} />Salvar</button>
      </PageHead>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {d.map((p, i) => (
          <div key={p.id} className="card p-5 space-y-3.5">
            <div className="flex justify-between items-center gap-2"><input value={p.nome} onChange={(e) => set(i, 'nome', e.target.value)} className="field font-semibold" /><Toggle on={p.ativo} labels={['ATIVO', 'OFF']} onClick={() => set(i, 'ativo', !p.ativo)} /></div>
            <div><label className="label">Descrição</label><textarea rows={2} value={p.desc} onChange={(e) => set(i, 'desc', e.target.value)} className="field text-xs" /></div>
            <div><label className="label">Preço mensal (R$, 0 = sob consulta)</label><input type="number" step="0.01" value={p.preco} onChange={num(i, 'preco')} className="field tabular-nums" /></div>
            <div className="grid grid-cols-3 gap-2">
              <div><label className="label">Agentes</label><input type="number" value={p.agentes} onChange={num(i, 'agentes')} className="field tabular-nums px-2.5" /></div>
              <div><label className="label">Conversas</label><input type="number" value={p.conversas} onChange={num(i, 'conversas')} className="field tabular-nums px-2.5" /></div>
              <div><label className="label">Usuários</label><input type="number" value={p.usuarios} onChange={num(i, 'usuarios')} className="field tabular-nums px-2.5" /></div>
            </div>
            <p className="text-[10px] text-muted">99 = ilimitado (agentes e usuários). Conversas 0 = ilimitado.</p>
            {p.preco > 0 && <div className="leaf-md p-3 bg-page dark:bg-dk-soft text-xs space-y-1">{Object.entries(CICLOS).map(([k, [l]]) => { const pr = precoCiclo(p, k); return <div key={k} className="flex justify-between"><span className="text-muted">{l}</span><span className="tabular-nums">{brl(pr.mes)}/mês{pr.meses > 1 ? ` · ${brl(pr.total)}` : ''}</span></div> })}</div>}
            <label className="flex items-center gap-2 text-xs text-muted"><input type="checkbox" checked={!!p.destaque} onChange={(e) => setD((x) => x.map((y, j) => ({ ...y, destaque: j === i ? e.target.checked : false })))} className="accent-[#FF6A00]" />Marcar como "mais escolhido"</label>
          </div>
        ))}
      </div>
    </div>
  )
}
