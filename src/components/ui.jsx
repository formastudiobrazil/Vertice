import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Check, ChevronDown, X, Mail, Globe, Webhook, Database } from 'lucide-react'
import { LOGO_FULL, LOGO_MARK, LOGO_WORD } from '../assets/logo'
import { useStore } from '../store'
import { cx } from '../lib/utils'

export function Logo({ className = 'h-10', mark = false, tagline = true }) {
  return <span className={cx('inline-block text-ink dark:text-dk-text [&>svg]:h-full [&>svg]:w-auto', className)} dangerouslySetInnerHTML={{ __html: mark ? LOGO_MARK : tagline ? LOGO_FULL : LOGO_WORD }} />
}

export function PageHead({ title, desc, children }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="h-page">{title}</h1>
        {desc && <p className="text-sm text-muted mt-1">{desc}</p>}
      </div>
      {children}
    </div>
  )
}

/* Seletor em balão (popover de vidro), substitui o select nativo */
export function Select({ value, options, onChange, placeholder = 'Selecionar', className }) {
  const [open, setOpen] = useState(false)
  const ref = useRef(null)
  const opts = options.map((o) => (typeof o === 'string' ? { value: o, label: o } : o))
  const cur = opts.find((o) => o.value === value)
  useEffect(() => {
    if (!open) return
    const off = (e) => !ref.current?.contains(e.target) && setOpen(false)
    document.addEventListener('mousedown', off)
    return () => document.removeEventListener('mousedown', off)
  }, [open])
  return (
    <div ref={ref} className={cx('relative', className)}>
      <button type="button" onClick={() => setOpen(!open)} className={cx('field flex items-center justify-between gap-2 text-left', open && 'border-brand')}>
        <span className={cx('truncate', !cur && 'text-muted')}>{cur?.label ?? placeholder}</span>
        <ChevronDown size={16} className={cx('shrink-0 text-muted transition-transform', open && 'rotate-180 text-brand')} />
      </button>
      {open && (
        <div className="glass leaf-md anim-pop absolute z-50 mt-1.5 w-full min-w-[180px] p-1.5 max-h-64 overflow-y-auto">
          {opts.map((o) => (
            <button key={o.value} type="button" onClick={() => { onChange(o.value); setOpen(false) }}
              className={cx('leaf-sm w-full flex items-center justify-between gap-2 px-3 py-2 text-sm text-left hover:bg-brand-soft dark:hover:bg-brand/15 hover:text-brand', o.value === value && 'text-brand font-semibold')}>
              <span className="truncate">{o.label}</span>
              {o.value === value && <Check size={14} />}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

export function Toggle({ on, onClick, labels = ['ON', 'OFF'] }) {
  return (
    <button type="button" onClick={onClick} className={cx('badge px-2.5 py-1 transition-colors', on ? 'bg-ok text-white' : 'bg-line text-muted dark:bg-dk-line')}>
      {on ? labels[0] : labels[1]}
    </button>
  )
}

export function Modal({ open, onClose, title, children }) {
  useEffect(() => {
    if (!open) return
    const k = (e) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  }, [open, onClose])
  if (!open) return null
  return createPortal(
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm" onMouseDown={onClose}>
      <div className="glass leaf w-full max-w-md p-6 space-y-4 anim-pop" onMouseDown={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between">
          <h3 className="title text-sm">{title}</h3>
          <button onClick={onClose} className="text-muted hover:text-brand"><X size={18} /></button>
        </div>
        {children}
      </div>
    </div>,
    document.body
  )
}

export function Toasts() {
  const { toasts } = useStore()
  return (
    <div className="fixed bottom-5 right-5 z-[60] flex flex-col gap-2 pointer-events-none">
      {toasts.map((t) => (
        <div key={t.id} className={cx('leaf-md px-4 py-3 text-xs font-medium shadow-lg anim-in pointer-events-auto',
          t.type === 'success' ? 'bg-ok text-white' : t.type === 'error' ? 'bg-bad text-white' : 'bg-ink text-white dark:bg-white dark:text-ink border-l-4 border-brand')}>
          {t.msg}
        </div>
      ))}
    </div>
  )
}

export function Avatar({ name, color, size = 'w-11 h-11 text-base' }) {
  return <div className={cx('leaf-md text-white font-semibold flex items-center justify-center shrink-0', size)} style={{ background: color }}>{name?.[0]}</div>
}

const WhatsApp = (p) => (
  <svg viewBox="0 0 24 24" width={p.size || 20} height={p.size || 20} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M3 21l1.65-3.8a9 9 0 1 1 3.4 2.9L3 21" /><path d="M9 10a.5.5 0 0 0 1 0V9a.5.5 0 0 0-1 0v1a5 5 0 0 0 5 5h1a.5.5 0 0 0 0-1h-1a.5.5 0 0 0 0 1" />
  </svg>
)
const Instagram = (p) => (
  <svg viewBox="0 0 24 24" width={p.size || 20} height={p.size || 20} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><path d="M17.5 6.5h.01" />
  </svg>
)
export const CHANNEL_ICONS = { whatsapp: WhatsApp, instagram: Instagram, mail: Mail, globe: Globe, webhook: Webhook, database: Database }
