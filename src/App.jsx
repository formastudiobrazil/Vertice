import { useEffect, useState } from 'react'
import { LayoutGrid, Bot, MessagesSquare, KanbanSquare, Sparkles, BarChart3, Radio, Menu, X, Moon, Sun, RotateCcw, Download } from 'lucide-react'
import { useStore } from './store'
import { Logo, Toasts } from './components/ui'
import { cx, exportLogsCSV } from './lib/utils'
import Overview from './pages/Overview'
import Agents from './pages/Agents'
import Conversations from './pages/Conversations'
import Crm from './pages/Crm'
import Copilot from './pages/Copilot'
import TiBi from './pages/TiBi'
import Channels from './pages/Channels'

const TABS = [
  { id: 'overview', label: 'Visão geral', icon: LayoutGrid, C: Overview },
  { id: 'agents', label: 'Hub de Agentes', icon: Bot, C: Agents, badge: 'agents' },
  { id: 'conversations', label: 'Conversas', icon: MessagesSquare, C: Conversations, badge: 'unread' },
  { id: 'crm', label: 'Gestão Comercial', icon: KanbanSquare, C: Crm },
  { id: 'copilot', label: 'Copiloto VÉRTICE', icon: Sparkles, C: Copilot },
  { id: 'tibi', label: 'T.I. e B.I.', icon: BarChart3, C: TiBi },
  { id: 'channels', label: 'Canais', icon: Radio, C: Channels },
]
const fromHash = () => { const h = location.hash.slice(1); return TABS.some((t) => t.id === h) ? h : 'overview' }

export default function App() {
  const { state, reset, toast } = useStore()
  const [tab, setTab] = useState(fromHash)
  const [menu, setMenu] = useState(false)
  const [dark, setDark] = useState(() => { try { return localStorage.getItem('vertice_theme') === 'dark' } catch { return false } })

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark)
    try { localStorage.setItem('vertice_theme', dark ? 'dark' : 'light') } catch {}
  }, [dark])
  useEffect(() => {
    const on = () => setTab(fromHash())
    window.addEventListener('hashchange', on)
    return () => window.removeEventListener('hashchange', on)
  }, [])

  const go = (id) => { if (location.hash.slice(1) !== id) location.hash = id; setTab(id); setMenu(false); window.scrollTo(0, 0) }
  const badges = { agents: state.agents.length, unread: state.conversations.reduce((s, c) => s + (c.unread || 0), 0) }
  const Cur = TABS.find((t) => t.id === tab)

  return (
    <div className="min-h-screen flex">
      {menu && <div onClick={() => setMenu(false)} className="fixed inset-0 bg-black/40 backdrop-blur-sm z-30 lg:hidden" />}

      <aside className={cx('fixed lg:sticky top-0 left-0 z-40 h-screen w-64 shrink-0 bg-white dark:bg-dk-card border-r border-line dark:border-dk-line flex flex-col justify-between transition-transform duration-200', menu ? 'translate-x-0' : '-translate-x-full lg:translate-x-0')}>
        <div className="p-5 flex flex-col gap-7 overflow-y-auto">
          <div className="flex items-center justify-between">
            <button onClick={() => go('overview')} aria-label="Início"><Logo className="h-12" /></button>
            <button onClick={() => setMenu(false)} className="lg:hidden text-muted"><X size={20} /></button>
          </div>
          <nav className="flex flex-col gap-1">
            {TABS.map((t) => {
              const active = t.id === tab
              return (
                <button key={t.id} onClick={() => go(t.id)}
                  className={cx('leaf-md flex items-center gap-3 px-3.5 py-2.5 text-[13px] text-left transition-colors',
                    active ? 'bg-brand-soft dark:bg-brand/15 text-brand font-semibold' : 'font-normal text-ink/80 dark:text-dk-text/75 hover:bg-page dark:hover:bg-dk-soft')}>
                  <t.icon size={18} className={active ? 'text-brand' : ''} />
                  <span className="flex-1">{t.label}</span>
                  {t.badge && <span className={cx('badge', t.badge === 'unread' ? 'bg-brand text-white' : 'bg-brand-soft text-brand dark:bg-brand/20')}>{badges[t.badge]}</span>}
                </button>
              )
            })}
          </nav>
        </div>
        <div className="p-5 border-t border-line dark:border-dk-line space-y-1.5">
          <p className="text-[11px] text-muted px-2 pb-1">O ponto mais alto da estratégia.</p>
          <button onClick={() => setDark(!dark)} className="leaf-md w-full flex items-center gap-2.5 px-3 py-2 text-[13px] hover:bg-page dark:hover:bg-dk-soft">
            {dark ? <Sun size={16} className="text-brand" /> : <Moon size={16} className="text-brand" />} Tema {dark ? 'claro' : 'escuro'}
          </button>
          <button onClick={() => { if (confirm('Restaurar os dados de exemplo? As alterações serão perdidas.')) { reset(); toast('Dados restaurados!', 'success') } }} className="leaf-md w-full flex items-center gap-2.5 px-3 py-2 text-xs text-muted hover:text-bad hover:bg-bad/5">
            <RotateCcw size={14} /> Resetar dados de exemplo
          </button>
        </div>
      </aside>

      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-20 bg-page/85 dark:bg-dk-bg/85 backdrop-blur-md border-b border-line dark:border-dk-line px-4 lg:px-8 py-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button onClick={() => setMenu(true)} className="lg:hidden -ml-1 p-1.5"><Menu size={20} /></button>
            <Logo mark className="h-6 lg:hidden" />
            <span className="title text-[11px] text-muted truncate">{Cur.label}</span>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={() => go('copilot')} className="btn-ghost hidden sm:inline-flex py-2"><Sparkles size={14} className="text-brand" />Copiloto</button>
            <button onClick={() => { exportLogsCSV(state.logs); toast('CSV exportado!', 'success') }} className="btn-soft py-2"><Download size={14} /><span className="hidden sm:inline">Exportar</span></button>
          </div>
        </header>

        <main key={tab} className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1460px] w-full mx-auto anim-in">
          <Cur.C go={go} dark={dark} />
        </main>
      </div>
      <Toasts />
    </div>
  )
}
