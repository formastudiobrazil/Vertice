import { useState } from 'react'

const WA_URL = 'https://wa.me/5555999545645?text=' + encodeURIComponent('Olá! Preciso de suporte no VÉRTICE.')
const WaIcon = ({ size = 15 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" /></svg>
)

// Rodapé padrão Formail: selo FormaStudio + botão de suporte
export function Footer({ flat = false, onSupport }) {
  const [logo, setLogo] = useState(true)
  const style = flat
    ? { background: '#fff', borderTop: '1px solid #EDEDED', position: 'relative' }
    : {}
  return (
    <footer className={flat ? '' : 'bar'} style={{ ...style, padding: '14px 24px', display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 8, fontSize: 11, lineHeight: 1.6, color: '#6B6B70' }}>
      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 14, minWidth: 0, flexWrap: 'wrap' }}>
        {logo && (
          <>
            <a href="https://www.formastudio.com.br" target="_blank" rel="noopener" aria-label="FormaStudio" style={{ display: 'inline-flex' }}>
              <img className="selo-logo" src="/forma-studio.svg" alt="FormaStudio" onError={() => setLogo(false)} style={{ display: 'block', height: 22, width: 'auto' }} />
            </a>
            <i className="selo-div" aria-hidden="true" style={{ width: 1, height: 22, background: '#D8D5D0', display: 'block' }} />
          </>
        )}
        <span style={{ letterSpacing: '.08em' }}>VÉRTICE É UMA TECNOLOGIA <a href="https://www.formastudio.com.br" target="_blank" rel="noopener" style={{ color: '#B84A00', fontWeight: 600, textDecoration: 'none' }}>FORMASTUDIO</a></span>
      </span>
      {onSupport
        ? <button type="button" className="ghost" onClick={onSupport} style={{ height: 32 }}><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10" /><circle cx="12" cy="12" r="4" /><path d="m4.93 4.93 4.24 4.24M14.83 14.83l4.24 4.24M14.83 9.17l4.24-4.24M4.93 19.07l4.24-4.24" /></svg>Suporte</button>
        : <a className="wa" href={WA_URL} target="_blank" rel="noopener" aria-label="Falar com o suporte no WhatsApp"><WaIcon />Suporte</a>}
    </footer>
  )
}
