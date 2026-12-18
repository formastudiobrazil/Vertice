import { useCallback, useEffect, useState } from 'react'
import { LifeBuoy, Plus } from 'lucide-react'
import { useStore } from '../store'
import { Modal, PageHead, Select } from '../components/ui'
import Conversa from '../components/Conversa'
import { api, CATS, ST, when } from '../lib/tickets'
import { cx } from '../lib/utils'

const WA = 'https://wa.me/5555999545645?text=' + encodeURIComponent('Olá! Preciso de suporte urgente no VÉRTICE.')

// Lista de chamados reutilizada pelo cliente (Suporte) e pelo master (Chamados)
export function useTickets() {
  const [list, setList] = useState(null)
  const [persist, setPersist] = useState(true)
  const [erro, setErro] = useState('')
  const load = useCallback(async () => {
    try { const d = await api(); setList(d.tickets); setPersist(d.persistente); setErro('') } catch (e) { setErro(e.message); setList((l) => l || []) }
  }, [])
  useEffect(() => { load(); const t = setInterval(load, 15000); return () => clearInterval(t) }, [load])
  const patch = (tk, id) => setList((l) => (tk ? (l.some((x) => x.id === tk.id) ? l.map((x) => (x.id === tk.id ? tk : x)) : [tk, ...l]) : l.filter((x) => x.id !== id)))
  return { list, persist, erro, load, patch }
}

export function TicketRow({ t, master, onOpen }) {
  const st = ST[t.status] || ST.aberto
  const pend = master ? t.ultimaMsgPor === 'cliente' && t.status !== 'resolvido' : t.ultimaMsgPor === 'suporte' && t.status !== 'resolvido'
  return (
    <button onClick={onOpen} className="w-full text-left px-5 py-4 flex items-center gap-4 hover:bg-page dark:hover:bg-dk-soft transition-colors">
      <span className={cx('w-2 h-2 rounded-full shrink-0', pend ? 'bg-brand' : 'bg-transparent')} />
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium truncate">{t.assunto}</p>
        <p className="text-[11px] text-muted truncate">{t.categoria}{master ? ` · ${t.nome || t.email}` : ''} · {t.msgs.length} mensage{t.msgs.length > 1 ? 'ns' : 'm'} · atualizado {when(t.atualizadoEm)}</p>
      </div>
      {pend && <span className="text-[10px] font-semibold uppercase tracking-wider text-brand hidden sm:inline">{master ? 'Aguardando equipe' : 'Nova resposta'}</span>}
      <span className={cx('chip shrink-0', st[1])}>{st[0]}</span>
    </button>
  )
}

export default function Suporte() {
  const { toast } = useStore()
  const { list, persist, erro, patch } = useTickets()
  const [novo, setNovo] = useState(false)
  const [f, setF] = useState({ assunto: '', categoria: CATS[0], texto: '' })
  const [busy, setBusy] = useState(false)
  const [aberto, setAberto] = useState(null)
  const cur = list?.find((x) => x.id === aberto)

  const criar = async (e) => {
    e.preventDefault(); setBusy(true)
    try {
      const d = await api('POST', { action: 'create', ...f })
      patch(d.ticket); setNovo(false); setF({ assunto: '', categoria: CATS[0], texto: '' })
      toast('Chamado aberto! A equipe FormaStudio já foi avisada.', 'success')
    } catch (err) { toast(err.message, 'error') } finally { setBusy(false) }
  }

  return (
    <div className="space-y-5">
      <PageHead title="Suporte" desc="Abra um chamado e acompanhe as respostas da equipe FormaStudio por aqui.">
        <button onClick={() => setNovo(true)} className="btn-primary"><Plus size={16} />Abrir chamado</button>
      </PageHead>

      {!persist && <div className="leaf-md px-4 py-3 text-xs bg-warn/10 text-warn">Armazenamento de teste: os chamados podem sumir. Conecte o Upstash Redis na Vercel (Storage) para guardar de vez.</div>}
      {erro && <div className="leaf-md px-4 py-3 text-xs bg-bad/10 text-bad">{erro}</div>}

      <div className="card overflow-hidden">
        <div className="px-5 py-4 border-b border-line dark:border-dk-line"><h3 className="title">Meus chamados</h3></div>
        {list === null ? <p className="p-6 text-sm text-muted">Carregando...</p>
          : list.length ? <div className="divide-y divide-line dark:divide-dk-line">{list.map((t) => <TicketRow key={t.id} t={t} onOpen={() => setAberto(t.id)} />)}</div>
          : (
            <div className="p-10 flex flex-col items-center text-center gap-3">
              <div className="leaf-md w-12 h-12 bg-brand-soft dark:bg-brand/15 text-brand flex items-center justify-center"><LifeBuoy size={22} /></div>
              <p className="text-sm font-medium">Nenhum chamado ainda</p>
              <p className="text-xs text-muted max-w-sm">Dúvida, problema ou sugestão? Abra um chamado e a equipe responde aqui mesmo.</p>
              <button onClick={() => setNovo(true)} className="btn-soft mt-1">Abrir chamado</button>
            </div>
          )}
      </div>

      <p className="text-xs text-muted">Urgente? <a href={WA} target="_blank" rel="noopener" className="text-[#B84A00] font-semibold hover:underline">Chame no WhatsApp (55) 99954.5645</a></p>

      <Modal open={novo} onClose={() => setNovo(false)} title="Abrir chamado">
        <form onSubmit={criar} className="space-y-3">
          <div><label className="label">Assunto</label><input required maxLength={140} value={f.assunto} onChange={(e) => setF({ ...f, assunto: e.target.value })} placeholder="Resumo do que aconteceu" className="field" /></div>
          <div><label className="label">Categoria</label><Select value={f.categoria} options={CATS} onChange={(v) => setF({ ...f, categoria: v })} /></div>
          <div><label className="label">Mensagem</label><textarea required rows={5} maxLength={4000} value={f.texto} onChange={(e) => setF({ ...f, texto: e.target.value })} placeholder="Conte os detalhes: o que fez, o que esperava e o que apareceu." className="field" /></div>
          <div className="flex justify-end gap-2 pt-1"><button type="button" onClick={() => setNovo(false)} className="btn-ghost">Cancelar</button><button disabled={busy} className="btn-primary">{busy ? 'Enviando...' : 'Enviar chamado'}</button></div>
        </form>
      </Modal>

      {cur && <Conversa tk={cur} onClose={() => setAberto(null)} onChange={(t) => patch(t, cur.id)} />}
    </div>
  )
}
