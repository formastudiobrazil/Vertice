import { useEffect, useRef, useState } from 'react'
import { Trash2 } from 'lucide-react'
import { Modal } from './ui'
import { api, ST, when } from '../lib/tickets'
import { cx } from '../lib/utils'

// Conversa de um chamado: cliente e suporte trocam mensagens (padrão Formail)
export default function Conversa({ tk, master, onClose, onChange }) {
  const [txt, setTxt] = useState('')
  const [erro, setErro] = useState('')
  const [busy, setBusy] = useState(false)
  const box = useRef(null)
  const lado = master ? 'suporte' : 'cliente'
  useEffect(() => { if (box.current) box.current.scrollTop = box.current.scrollHeight }, [tk?.msgs.length])
  if (!tk) return null

  const run = async (body) => {
    setBusy(true); setErro('')
    try { const d = await api('POST', { id: tk.id, ...body }); onChange(d.ticket || null) } catch (e) { setErro(e.message) } finally { setBusy(false) }
  }
  const enviar = async (e) => { e.preventDefault(); if (!txt.trim()) return; await run({ action: 'msg', texto: txt.trim(), comoSuporte: master }); setTxt('') }
  const st = ST[tk.status] || ST.aberto

  return (
    <Modal open onClose={onClose} title={tk.assunto}>
      <div className="space-y-3 min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <span className={cx('chip', st[1])}>{st[0]}</span>
          <span className="text-[11px] text-muted">{tk.categoria}{master ? ` · ${tk.nome || tk.email}` : ''} · aberto em {when(tk.criadoEm)}</span>
        </div>
        {master && (
          <div className="flex flex-wrap gap-1.5">
            {Object.keys(ST).filter((k) => k !== tk.status).map((k) => <button key={k} disabled={busy} onClick={() => run({ action: 'status', status: k })} className="ghost text-[11px]">Marcar {ST[k][0].toLowerCase()}</button>)}
            <button disabled={busy} onClick={() => confirm('Excluir este chamado?') && run({ action: 'delete' }).then(onClose)} className="ghost text-[11px] ml-auto hover:!text-bad hover:!border-bad"><Trash2 size={12} />Excluir</button>
          </div>
        )}
        <div ref={box} className="max-h-80 overflow-y-auto flex flex-col gap-2 pr-1">
          {tk.msgs.map((m, i) => (
            <div key={i} className={cx('leaf-sm max-w-[88%] px-3 py-2 border border-line dark:border-dk-line', m.de === lado ? 'self-end' : 'self-start', m.de === 'suporte' ? 'bg-brand-soft dark:bg-brand/10' : 'bg-page dark:bg-dk-soft')}>
              <div className="text-[11px] text-muted">{m.autor} · {when(m.em)}</div>
              <div className="text-[13px] whitespace-pre-wrap break-words">{m.texto}</div>
            </div>
          ))}
        </div>
        {erro && <div className="leaf-sm px-3 py-2 text-xs bg-bad/10 text-bad">{erro}</div>}
        {tk.status === 'resolvido' && !master && <p className="text-[11px] text-muted">Chamado resolvido. Responda abaixo para reabrir.</p>}
        <form onSubmit={enviar} className="flex gap-2 items-end">
          <textarea rows={3} value={txt} onChange={(e) => setTxt(e.target.value)} placeholder="Escreva sua mensagem" className="field text-sm" />
          <button disabled={busy || !txt.trim()} className="btn-primary">Enviar</button>
        </form>
      </div>
    </Modal>
  )
}
