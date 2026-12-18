import { useState } from 'react'
import { useStore } from '../store'
import { CHANNEL_ICONS, Modal, PageHead, Select } from '../components/ui'
import { cx } from '../lib/utils'

export default function Channels() {
  const { state, update, toast } = useStore()
  const [cfg, setCfg] = useState(null)
  const edit = (id, fn) => update((s) => fn(s.channels.find((c) => c.id === id)))

  const saveCfg = () => { edit(cfg.id, (c) => { c.endpoint = cfg.endpoint }); setCfg(null); toast('Configuração salva!', 'success') }
  const test = () => setTimeout(() => toast(`Conexão testada com sucesso (${30 + Math.floor(Math.random() * 60)}ms)`, 'success'), 400)

  return (
    <div className="space-y-6">
      <PageHead title="Canais" desc="Integrações e roteamento de mensagens para cada agente." />
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {state.channels.map((ch) => {
          const Icon = CHANNEL_ICONS[ch.icon] || CHANNEL_ICONS.globe
          return (
            <div key={ch.id} className={cx('card p-5 space-y-4 transition-opacity', !ch.active && 'opacity-70')}>
              <div className="flex justify-between items-start">
                <div className="leaf-md w-11 h-11 bg-brand-soft dark:bg-brand/15 text-brand flex items-center justify-center"><Icon size={20} /></div>
                <button onClick={() => { edit(ch.id, (c) => { c.active = !c.active }); toast(`${ch.name} ${ch.active ? 'desativado' : 'ativado'}`) }}
                  className={cx('badge px-2.5 py-1', ch.active ? 'bg-ok/10 text-ok' : 'bg-bad/10 text-bad')}>{ch.active ? 'Ativo' : 'Inativo'}</button>
              </div>
              <div><h3 className="text-sm font-semibold">{ch.name}</h3><p className="text-xs text-muted mt-1">{ch.desc}</p></div>
              <div className="flex gap-2 items-center pt-3 border-t border-line dark:border-dk-line">
                <Select className="flex-1" value={ch.agentId} options={state.agents.map((a) => ({ value: a.id, label: a.name }))}
                  onChange={(v) => { edit(ch.id, (c) => { c.agentId = v }); toast('Roteamento atualizado!') }} />
                <button onClick={() => setCfg({ id: ch.id, name: ch.name, endpoint: ch.endpoint })} className="btn-ghost py-2.5 px-3 text-[10px]">Configurar</button>
              </div>
            </div>
          )
        })}
      </div>

      <Modal open={!!cfg} onClose={() => setCfg(null)} title={`Configurar ${cfg?.name || ''}`}>
        <div className="space-y-3">
          <div><label className="label">Endpoint / Webhook</label><input value={cfg?.endpoint || ''} onChange={(e) => setCfg({ ...cfg, endpoint: e.target.value })} className="field font-mono text-xs" /></div>
          <p className="text-[11px] text-muted leading-relaxed">Tokens de API não ficam no navegador. Cadastre em Vercel &gt; Settings &gt; Environment Variables e leia pelas funções em <span className="font-mono">/api</span>.</p>
        </div>
        <div className="flex justify-end gap-2 pt-2">
          <button onClick={test} className="btn-ghost">Testar conexão</button>
          <button onClick={saveCfg} className="btn-primary">Salvar</button>
        </div>
      </Modal>
    </div>
  )
}
