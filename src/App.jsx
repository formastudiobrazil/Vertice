import { useEffect, useState } from 'react'
import { LayoutGrid, Bot, MessagesSquare, KanbanSquare, Sparkles, BarChart3, Radio, Moon, Sun, RotateCcw, Download, LogOut, LifeBuoy, Inbox, Users, CreditCard, UserCircle, Gauge, Building2, Tags, Wallet, Magnet } from 'lucide-react'
import { useStore } from './store'
import { useAuth } from './auth'
import { Footer } from './components/Footer'
import Login from './pages/Login'
import { Logo, Toasts } from './components/ui'
import { cx, exportLogsCSV } from './lib/utils'
import Overview from './pages/Overview'
import Agents from './pages/Agents'
import Conversations from './pages/Conversations'
import Crm from './pages/Crm'
import Copilot from './pages/Copilot'
import TiBi from './pages/TiBi'
import Channels from './pages/Channels'
import Suporte, { useTickets } from './pages/Suporte'
import Chamados from './pages/Chamados'
import Equipe from './pages/Equipe'
import Assinatura from './pages/Assinatura'
import Perfil from './pages/Perfil'
import MasterDash from './pages/master/MasterDash'
import Empresas from './pages/master/Empresas'
import Planos from './pages/master/Planos'
import Financeiro from './pages/master/Financeiro'
import Leads from './pages/master/Leads'

const TABS = [
  { id: 'overview', label: 'Visão geral', icon: LayoutGrid, C: Overview },
  { id: 'agents', label: 'Hub de Agentes', icon: Bot, C: Agents, badge: 'agents' },
  { id: 'conversations', label: 'Conversas', icon: MessagesSquare, C: Conversations, badge: 'unread' },
  { id: 'crm', label: 'Gestão Comercial', icon: KanbanSquare, C: Crm },
  { id: 'copilot', label: 'Copiloto VÉRTICE', icon: Sparkles, C: Copilot },
  { id: 'tibi', label: 'T.I. e B.I.', icon: BarChart3, C: TiBi },
  { id: 'channels', label: 'Canais', icon: Radio, C: Channels },
  { id: 'equipe', label: 'Equipe', icon: Users, C: Equipe, grupo: 'conta' },
  { id: 'assinatura', label: 'Assinatura', icon: CreditCard, C: Assinatura, grupo: 'conta' },
  { id: 'perfil', label: 'Perfil', icon: UserCircle, C: Perfil, grupo: 'conta' },
  { id: 'suporte', label: 'Suporte', icon: LifeBuoy, C: Suporte, grupo: 'base' },
  { id: 'master', label: 'Dashboard master', icon: Gauge, C: MasterDash, grupo: 'master' },
  { id: 'leads', label: 'Leads', icon: Magnet, C: Leads, grupo: 'master' },
  { id: 'empresas', label: 'Empresas', icon: Building2, C: Empresas, grupo: 'master' },
  { id: 'planos', label: 'Planos', icon: Tags, C: Planos, grupo: 'master' },
  { id: 'financeiro', label: 'Financeiro', icon: Wallet, C: Financeiro, grupo: 'master' },
  { id: 'chamados', label: 'Chamados', icon: Inbox, C: Chamados, grupo: 'master' },
]
const NavItem = ({ t, tab, go, children }) => <button onClick={() => go(t.id)} className={cx('nav', t.id === tab && 'on')}><t.icon size={16} />{t.label}{children}</button>
const fromHash = () => { const h = location.hash.slice(1); return TABS.some((t) => t.id === h) ? h : 'overview' }

export default function App() {
  const { user, logout } = useAuth()
  if (user === undefined) return <div className="min-h-screen grid place-items-center bg-page"><Logo mark className="h-10 animate-pulse" /></div>
  if (!user) return <><Login /><Toasts /></>
  return <Painel user={user} logout={logout} />
}

// Contador de chamados aguardando a equipe (só para o master)
function ChamadosNav({ active, onClick }) {
  const { list } = useTickets()
  const n = (list || []).filter((t) => t.status !== 'resolvido' && t.ultimaMsgPor === 'cliente').length
  return <button onClick={onClick} className={cx('nav', active && 'on')}><Inbox size={16} />Chamados{n > 0 && <span className="nav-bdg">{n}</span>}</button>
}

// Aviso de versão beta em todas as telas do sistema
export function BetaAviso({ className = '' }) {
  return (
    <div role="status" className={cx('leaf-md flex items-center gap-3 px-4 py-2.5 bg-brand-soft dark:bg-brand/15 border border-brand-border dark:border-brand/30 text-[#B84A00] dark:text-brand text-xs', className)}>
      <span className="badge bg-brand text-white px-2 py-1 tracking-[0.1em] shrink-0">BETA</span>
      <span><b className="font-semibold">Em teste beta.</b> Algumas funções ainda são simuladas e os dados podem ser apagados.</span>
    </div>
  )
}

function Painel({ user, logout }) {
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
  const Cur = TABS.find((t) => t.id === tab && (t.grupo !== 'master' || user.master)) || TABS[0]

  return (
    <div className={cx('shell', menu && 'menu-open')}>
      <aside className="side" id="menu-lateral"><div className="side-in">
        <button onClick={() => go('overview')} className="logo-link text-left" aria-label="Início do painel"><Logo tagline={false} className="h-[60px]" /></button>
        <div className="side-lab">Hub comercial de agentes</div>
        {TABS.filter((t) => !t.grupo).map((t) => (
          <button key={t.id} onClick={() => go(t.id)} className={cx('nav', t.id === tab && 'on')}>
            <t.icon size={16} />{t.label}
            {t.badge && badges[t.badge] > 0 && <span className={cx('nav-bdg', t.badge === 'agents' && 'soft')}>{badges[t.badge]}</span>}
          </button>
        ))}
        <div className="side-lab" style={{ padding: '18px 14px 6px' }}>Minha conta</div>
        {TABS.filter((t) => t.grupo === 'conta').map((t) => <NavItem key={t.id} t={t} tab={tab} go={go} />)}
        {user.master && <>
          <div className="side-lab" style={{ padding: '18px 14px 6px' }}>Equipe FormaStudio</div>
          {TABS.filter((t) => t.grupo === 'master' && t.id !== 'chamados').map((t) => <NavItem key={t.id} t={t} tab={tab} go={go} />)}
          <ChamadosNav active={tab === 'chamados'} onClick={() => go('chamados')} />
        </>}
        <div style={{ flex: 1 }} />
        <button className={cx('nav', tab === 'suporte' && 'on')} onClick={() => go('suporte')}><LifeBuoy size={16} />Suporte</button>
        <button className="nav" onClick={() => setDark(!dark)}>{dark ? <Sun size={16} /> : <Moon size={16} />}Tema {dark ? 'claro' : 'escuro'}</button>
        <button className="nav" onClick={() => { if (confirm('Restaurar os dados de exemplo? As alterações serão perdidas.')) { reset(); toast('Dados restaurados!', 'success') } }}><RotateCcw size={16} />Resetar dados</button>
        <button className="nav" onClick={() => { logout(); location.hash = '' }}><LogOut size={16} />Sair</button>
      </div></aside>
      <div className="side-bg" onClick={() => setMenu(false)} aria-hidden="true" />

      <div className="wrap">
        <BetaAviso />
        <header className="bar" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16, padding: '14px 24px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
            <button type="button" className="menu-btn" aria-label={menu ? 'Fechar menu' : 'Abrir menu'} aria-expanded={menu} aria-controls="menu-lateral" onClick={() => setMenu((v) => !v)}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">{menu ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}</svg>
            </button>
            <div className="ttl">{Cur.label}</div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, minWidth: 0 }}>
            <button type="button" className="ghost hide-sm" onClick={() => go('copilot')}><Sparkles size={13} />Copiloto</button>
            <button type="button" className="ghost" onClick={() => { exportLogsCSV(state.logs); toast('CSV exportado!', 'success') }}><Download size={13} />Exportar</button>
            <div className="hd-user" style={{ fontSize: 12, color: '#6B6B70', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: 220, cursor: 'pointer' }} onClick={() => go('perfil')}>{user.nome || user.email}</div>
          </div>
        </header>

        <main key={tab} className="main anim-in"><Cur.C go={go} dark={dark} /></main>
        <Footer onSupport={() => go('suporte')} />
      </div>
      <Toasts />
    </div>
  )
}
